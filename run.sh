#!/usr/bin/env bash
set -e

echo "=================================================="
echo "  CipherLab - Encryption & Decryption Laboratory"
echo "=================================================="
echo ""

if ! command -v python3 &> /dev/null; then
    echo "[خطأ] لم يتم العثور على Python 3 في النظام."
    echo "الرجاء تثبيت Python 3 ثم إعادة المحاولة."
    exit 1
fi

if [ ! -d "venv" ]; then
    echo "[1/3] جاري إنشاء البيئة الافتراضية للمشروع..."
    python3 -m venv venv
else
    echo "[1/3] البيئة الافتراضية موجودة مسبقاً."
fi

source venv/bin/activate

echo "[2/3] جاري التحقق من المكتبات وتثبيت المتطلبات..."
pip install -q -r requirements.txt

echo "[3/3] تم تشغيل الخادم بنجاح!"
echo ""
echo "=================================================="
echo "  افتح المتصفح وانتقل إلى الرابط التالي:"
echo "  http://127.0.0.1:5000"
echo ""
echo "  لإيقاف الخادم اضغط Ctrl + C"
echo "=================================================="
echo ""

python app.py
