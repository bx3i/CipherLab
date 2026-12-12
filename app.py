import os
import time
import base64
import binascii
from collections import Counter, defaultdict, deque
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

MAX_TEXT_LENGTH = 50000
app.config["MAX_CONTENT_LENGTH"] = 1 * 1024 * 1024  # 1 MB حد أقصى لحجم الطلب

RATE_LIMIT_MAX_REQUESTS = 60
RATE_LIMIT_WINDOW_SECONDS = 60
_request_logs = defaultdict(deque)

MORSE_CODE_DICT = {
    'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.',
    'F': '..-.', 'G': '--.', 'H': '....', 'I': '..', 'J': '.---',
    'K': '-.-', 'L': '.-..', 'M': '--', 'N': '-.', 'O': '---',
    'P': '.--.', 'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-',
    'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-', 'Y': '-.--',
    'Z': '--..',
    '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
    '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
    '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.',
    '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-',
    '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-',
    '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.',
    '$': '...-..-', '@': '.--.-.'
}

REVERSE_MORSE_DICT = {value: key for key, value in MORSE_CODE_DICT.items()}


def _get_client_ip():
    forwarded_for = request.headers.get("X-Forwarded-For", "")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    return request.remote_addr or "unknown"


def _is_rate_limited(client_ip):
    now = time.time()
    timestamps = _request_logs[client_ip]
    while timestamps and now - timestamps[0] > RATE_LIMIT_WINDOW_SECONDS:
        timestamps.popleft()
    if len(timestamps) >= RATE_LIMIT_MAX_REQUESTS:
        return True
    timestamps.append(now)
    return False


@app.after_request
def add_security_headers(response):
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self'; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data:; "
        "connect-src 'self'; "
        "frame-ancestors 'none'; "
        "base-uri 'self'; "
        "form-action 'self';"
    )
    return response


@app.errorhandler(413)
def payload_too_large(_error):
    return jsonify({
        "success": False,
        "error": "حجم البيانات المرسلة كبير جداً. الحد الأقصى المسموح به هو 1 ميجابايت."
    }), 413


def process_morse(text, mode):
    if not text or not text.strip():
        raise ValueError("الرجاء إدخال نص للمعالجة.")

    if mode == "encode":
        words = text.upper().strip().split()
        encoded_words = []
        unsupported = set()
        for word in words:
            encoded_chars = []
            for char in word:
                if char in MORSE_CODE_DICT:
                    encoded_chars.append(MORSE_CODE_DICT[char])
                else:
                    unsupported.add(char)
            if encoded_chars:
                encoded_words.append(" ".join(encoded_chars))
        if unsupported:
            bad_chars = ", ".join(sorted(unsupported))
            raise ValueError(f"توجد رموز غير مدعومة في شفرة مورس: {bad_chars}")
        return " / ".join(encoded_words)

    elif mode == "decode":
        normalized = text.strip().replace("   ", " / ")
        words = normalized.split("/")
        decoded_words = []
        invalid_tokens = set()
        for word in words:
            tokens = word.strip().split()
            decoded_chars = []
            for token in tokens:
                if token in REVERSE_MORSE_DICT:
                    decoded_chars.append(REVERSE_MORSE_DICT[token])
                else:
                    invalid_tokens.add(token)
            if decoded_chars:
                decoded_words.append("".join(decoded_chars))
        if invalid_tokens:
            bad_tokens = ", ".join(sorted(invalid_tokens))
            raise ValueError(f"رموز مورس غير صالحة: {bad_tokens}")
        return " ".join(decoded_words)

    raise ValueError("وضع العملية غير صالح.")


def process_caesar(text, mode, shift):
    if not text:
        raise ValueError("الرجاء إدخال نص للمعالجة.")

    try:
        shift_val = int(shift)
    except (ValueError, TypeError):
        raise ValueError("مقدار الإزاحة (Shift) يجب أن يكون رقماً صحيحاً.")

    if mode == "decode":
        shift_val = -shift_val
    elif mode != "encode":
        raise ValueError("وضع العملية غير صالح.")

    result = []
    for char in text:
        if 'A' <= char <= 'Z':
            shifted = (ord(char) - ord('A') + shift_val) % 26 + ord('A')
            result.append(chr(shifted))
        elif 'a' <= char <= 'z':
            shifted = (ord(char) - ord('a') + shift_val) % 26 + ord('a')
            result.append(chr(shifted))
        else:
            result.append(char)

    return "".join(result)


def process_base64(text, mode):
    if not text:
        raise ValueError("الرجاء إدخال نص للمعالجة.")

    if mode == "encode":
        encoded_bytes = base64.b64encode(text.encode("utf-8"))
        return encoded_bytes.decode("utf-8")

    elif mode == "decode":
        cleaned = text.strip()
        try:
            decoded_bytes = base64.b64decode(cleaned, validate=True)
            return decoded_bytes.decode("utf-8")
        except (binascii.Error, UnicodeDecodeError):
            raise ValueError("مدخل Base64 غير صالح أو لا يمثل نص UTF-8 صحيح.")

    raise ValueError("وضع العملية غير صالح.")


def process_binary(text, mode):
    if not text:
        raise ValueError("الرجاء إدخال نص للمعالجة.")

    if mode == "encode":
        utf8_bytes = text.encode("utf-8")
        return " ".join(format(byte, "08b") for byte in utf8_bytes)

    elif mode == "decode":
        cleaned = text.strip()
        tokens = cleaned.split()
        if not tokens:
            raise ValueError("الرجاء إدخال بتات ثنائية صالحة.")
        byte_list = bytearray()
        for token in tokens:
            if len(token) != 8 or any(bit not in ("0", "1") for bit in token):
                raise ValueError(f"وحدة ثنائية غير صالحة '{token}'. يجب أن تتكون كل وحدة من 8 بتات (0 أو 1) مفصولة بمسافة.")
            byte_list.append(int(token, 2))
        try:
            return byte_list.decode("utf-8")
        except UnicodeDecodeError:
            raise ValueError("تسلسل البايتات الثنائية لا يكوّن نص UTF-8 صالحاً.")

    raise ValueError("وضع العملية غير صالح.")


def process_rot13(text):
    if not text:
        raise ValueError("الرجاء إدخال نص للمعالجة.")
    return process_caesar(text, "encode", 13)


def analyze_text(text):
    if not text:
        raise ValueError("الرجاء إدخال نص لتحليله.")

    total_chars = len(text)
    chars_no_spaces = sum(1 for c in text if not c.isspace())
    words_count = len(text.split())
    digits_count = sum(1 for c in text if c.isdigit())
    special_chars_count = sum(1 for c in text if not c.isalnum() and not c.isspace())

    letters_only = [c.lower() for c in text if c.isalpha()]
    if letters_only:
        counter = Counter(letters_only)
        most_common_char, most_common_count = counter.most_common(1)[0]
    else:
        non_space = [c for c in text if not c.isspace()]
        if non_space:
            counter = Counter(non_space)
            most_common_char, most_common_count = counter.most_common(1)[0]
        else:
            most_common_char, most_common_count = "لا يوجد", 0

    return {
        "total_chars": total_chars,
        "chars_no_spaces": chars_no_spaces,
        "words_count": words_count,
        "digits_count": digits_count,
        "special_chars_count": special_chars_count,
        "most_common_char": most_common_char,
        "most_common_count": most_common_count
    }


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/process", methods=["POST"])
def api_process():
    client_ip = _get_client_ip()
    if _is_rate_limited(client_ip):
        return jsonify({
            "success": False,
            "error": "تم تجاوز الحد المسموح من الطلبات. يرجى الانتظار دقيقة ثم المحاولة."
        }), 429

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"success": False, "error": "تنسيق البيانات المرسلة غير صالح."}), 400

    tool = data.get("tool", "")
    text = data.get("text", "")
    mode = data.get("mode", "encode")
    shift = data.get("shift", 3)

    if not isinstance(tool, str) or not isinstance(text, str) or not isinstance(mode, str):
        return jsonify({"success": False, "error": "أنواع البيانات المدخلة غير صالحة."}), 400

    if len(text) > MAX_TEXT_LENGTH:
        return jsonify({
            "success": False,
            "error": f"النص المدخل طويل جداً. الحد الأقصى المسموح به هو {MAX_TEXT_LENGTH} حرف."
        }), 400

    try:
        if tool == "morse":
            output = process_morse(text, mode)
            return jsonify({"success": True, "result": output, "type": "text"})

        elif tool == "caesar":
            output = process_caesar(text, mode, shift)
            return jsonify({"success": True, "result": output, "type": "text"})

        elif tool == "base64":
            output = process_base64(text, mode)
            return jsonify({"success": True, "result": output, "type": "text"})

        elif tool == "binary":
            output = process_binary(text, mode)
            return jsonify({"success": True, "result": output, "type": "text"})

        elif tool == "rot13":
            output = process_rot13(text)
            return jsonify({"success": True, "result": output, "type": "text"})

        elif tool == "analyzer":
            stats = analyze_text(text)
            return jsonify({"success": True, "result": stats, "type": "stats"})

        else:
            return jsonify({"success": False, "error": "الأداة المطلوبة غير معروفة."}), 400

    except ValueError as err:
        return jsonify({"success": False, "error": str(err)}), 400
    except Exception:
        return jsonify({"success": False, "error": "حدث خطأ غير متوقع أثناء المعالجة."}), 500


if __name__ == "__main__":
    debug_mode = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(debug=debug_mode)
