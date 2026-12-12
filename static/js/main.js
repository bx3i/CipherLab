const CREATOR_PROFILE = {
    arabicName: "العراب",
    englishTitle: "THE GODFATHER",
    role: "مطور ومصمم مشروع CipherLab.",
    quote: "«وراء كل شفرة حكاية، ووراء كل نظام عقل صمّمه.»"
};

const TOOLS_CONFIG = {
    morse: {
        title: "Morse Code Converter",
        category: "Encoding / Decoding",
        description: "تحويل النصوص الإنجليزية والأرقام إلى شفرة مورس والعكس مع الفصل الصحيح بين الكلمات بعلامة ( / ).",
        hasMode: true,
        hasShift: false,
        isAnalyzer: false,
        placeholderEncode: "أدخل نصاً إنجليزياً مثل: HELLO CIPHERLAB",
        placeholderDecode: "أدخل شفرة مورس مثل: .... . .-.. .-.. --- / .-- --- .-. .-.. -.."
    },
    caesar: {
        title: "Caesar Cipher",
        category: "Classical Encryption",
        description: "تشفير وفك تشفير النصوص الإنجليزية عبر إزاحة الحروف بمقدار محدد (Shift) مع الحفاظ على حالة الأحرف.",
        hasMode: true,
        hasShift: true,
        isAnalyzer: false,
        placeholderEncode: "أدخل النص الإنجليزي لتشفيره...",
        placeholderDecode: "أدخل النص المشفر لفك تشفيره..."
    },
    base64: {
        title: "Base64 Encoder / Decoder",
        category: "Data Encoding (UTF-8)",
        description: "تحويل النصوص بترميز UTF-8 إلى سلسلة Base64 قياسية أو استعادة النص الأصلي منها.",
        hasMode: true,
        hasShift: false,
        isAnalyzer: false,
        placeholderEncode: "أدخل أي نص (عربي أو إنجليزي) لتحويله إلى Base64...",
        placeholderDecode: "أدخل نص Base64 صالح لفك ترميزه..."
    },
    binary: {
        title: "Binary Translator",
        category: "Binary Representation (UTF-8)",
        description: "تحويل النصوص العربية والإنجليزية إلى نظام العد الثنائي (8 بتات لكل بايت) والعكس بدقة.",
        hasMode: true,
        hasShift: false,
        isAnalyzer: false,
        placeholderEncode: "أدخل نصاً لتحويله إلى أصفار وآحاد...",
        placeholderDecode: "أدخل بتات ثنائية مفصولة بمسافة مثل: 01001000 01101001"
    },
    rot13: {
        title: "ROT13 Cipher",
        category: "Substitution Cipher",
        description: "تدوير الحروف الإنجليزية بمقدار 13 مرتبة؛ العملية نفسها تُستخدم للتشفير وفك التشفير.",
        hasMode: false,
        hasShift: false,
        isAnalyzer: false,
        placeholderEncode: "أدخل نصاً إنجليزياً لتطبيق تدوير ROT13...",
        placeholderDecode: ""
    },
    analyzer: {
        title: "Text Analyzer",
        category: "Statistical Text Inspection",
        description: "فحص إحصائي شامل للنص: عدد الأحرف، الكلمات، الأرقام، الرموز الخاصة، وأكثر حرف تكراراً.",
        hasMode: false,
        hasShift: false,
        isAnalyzer: true,
        placeholderEncode: "أدخل أي نص هنا لتحليل مكوناته وإحصائياته...",
        placeholderDecode: ""
    }
};

const STORAGE_KEYS = {
    THEME: "cipherlab_theme",
    HISTORY: "cipherlab_history"
};

let currentTool = "morse";
let currentMode = "encode";

document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initCreatorProfile();
    initNavigation();
    initToolSelection();
    initWorkspaceControls();
    renderHistory();
    updateToolUI();
});

function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || "dark";
    applyTheme(savedTheme);

    const toggleBtn = document.getElementById("theme-toggle-btn");
    toggleBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        localStorage.setItem(STORAGE_KEYS.THEME, next);
    });
}

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const icon = document.getElementById("theme-icon");
    icon.textContent = theme === "dark" ? "☀️" : "🌙";
}

function initCreatorProfile() {
    document.getElementById("gf-ar-name").textContent = CREATOR_PROFILE.arabicName;
    document.getElementById("gf-en-title").textContent = CREATOR_PROFILE.englishTitle;
    document.getElementById("gf-role").textContent = CREATOR_PROFILE.role;
    document.getElementById("gf-quote").textContent = CREATOR_PROFILE.quote;

    const overlay = document.getElementById("godfather-overlay");
    const openBtn = document.getElementById("nav-creator-btn");
    const closeBtn = document.getElementById("godfather-close-btn");
    const backdrop = document.getElementById("godfather-backdrop");

    openBtn.addEventListener("click", () => {
        if (!overlay.classList.contains("open")) {
            overlay.classList.add("open");
            overlay.setAttribute("aria-hidden", "false");
        }
    });

    const closeOverlay = () => {
        if (overlay.classList.contains("open")) {
            overlay.classList.remove("open");
            overlay.setAttribute("aria-hidden", "true");
        }
    };

    closeBtn.addEventListener("click", closeOverlay);
    backdrop.addEventListener("click", closeOverlay);

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && overlay.classList.contains("open")) {
            closeOverlay();
        }
    });
}

function initNavigation() {
    const labBtn = document.getElementById("nav-lab-btn");
    const guideBtn = document.getElementById("nav-guide-btn");
    const labView = document.getElementById("lab-view");
    const guideView = document.getElementById("guide-view");

    labBtn.addEventListener("click", () => {
        labBtn.classList.add("active");
        guideBtn.classList.remove("active");
        labView.classList.remove("hidden");
        guideView.classList.add("hidden");
    });

    guideBtn.addEventListener("click", () => {
        guideBtn.classList.add("active");
        labBtn.classList.remove("active");
        guideView.classList.remove("hidden");
        labView.classList.add("hidden");
    });

    document.querySelectorAll(".try-example-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const tool = btn.getAttribute("data-tool");
            const mode = btn.getAttribute("data-mode") || "encode";
            const sample = btn.getAttribute("data-sample") || "";
            const shift = btn.getAttribute("data-shift");

            currentTool = tool;
            currentMode = mode;

            document.querySelectorAll(".tool-item").forEach((item) => {
                item.classList.toggle("active", item.getAttribute("data-tool") === tool);
            });

            if (shift) {
                document.getElementById("shift-input").value = shift;
            }

            updateToolUI();
            const inputArea = document.getElementById("input-text");
            inputArea.value = sample;
            updateLiveCounter();

            labBtn.click();
            executeOperation();
        });
    });
}

function initToolSelection() {
    const toolButtons = document.querySelectorAll(".tool-item");
    toolButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            toolButtons.forEach((item) => item.classList.remove("active"));
            btn.classList.add("active");
            currentTool = btn.getAttribute("data-tool");
            currentMode = "encode";
            updateToolUI();
        });
    });
}

function updateToolUI() {
    const config = TOOLS_CONFIG[currentTool];
    document.getElementById("active-tool-title").textContent = config.title;
    document.getElementById("tool-type-badge").textContent = config.category;
    document.getElementById("active-tool-desc").textContent = config.description;

    const modeGroup = document.getElementById("mode-switcher-group");
    const shiftGroup = document.getElementById("caesar-shift-group");
    const textOutputContainer = document.getElementById("text-output-container");
    const statsOutputContainer = document.getElementById("stats-output-container");
    const inputText = document.getElementById("input-text");
    const outputText = document.getElementById("output-text");

    modeGroup.classList.toggle("hidden", !config.hasMode);
    shiftGroup.classList.toggle("hidden", !config.hasShift);

    document.querySelectorAll(".mode-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-mode") === currentMode);
    });

    if (config.isAnalyzer) {
        textOutputContainer.classList.add("hidden");
        statsOutputContainer.classList.remove("hidden");
    } else {
        textOutputContainer.classList.remove("hidden");
        statsOutputContainer.classList.add("hidden");
    }

    inputText.placeholder = currentMode === "decode" && config.placeholderDecode
        ? config.placeholderDecode
        : config.placeholderEncode;

    outputText.value = "";
}

function initWorkspaceControls() {
    const encodeBtn = document.getElementById("mode-encode-btn");
    const decodeBtn = document.getElementById("mode-decode-btn");
    const executeBtn = document.getElementById("execute-btn");
    const clearBtn = document.getElementById("clear-btn");
    const copyBtn = document.getElementById("copy-btn");
    const reuseBtn = document.getElementById("reuse-btn");
    const inputText = document.getElementById("input-text");
    const clearHistoryBtn = document.getElementById("clear-history-btn");

    encodeBtn.addEventListener("click", () => {
        currentMode = "encode";
        updateToolUI();
    });

    decodeBtn.addEventListener("click", () => {
        currentMode = "decode";
        updateToolUI();
    });

    inputText.addEventListener("input", updateLiveCounter);

    executeBtn.addEventListener("click", executeOperation);

    clearBtn.addEventListener("click", () => {
        inputText.value = "";
        document.getElementById("output-text").value = "";
        resetStatsCards();
        updateLiveCounter();
        showToast("تم مسح الحقول بنجاح.", "success");
    });

    copyBtn.addEventListener("click", async () => {
        const outputVal = document.getElementById("output-text").value;
        if (!outputVal) {
            showToast("لا توجد نتيجة لنسخها.", "error");
            return;
        }
        try {
            await navigator.clipboard.writeText(outputVal);
            showToast("تم نسخ النتيجة إلى الحافظة!", "success");
        } catch {
            showToast("تعذر النسخ التلقائي، انسخ النص يدوياً.", "error");
        }
    });

    reuseBtn.addEventListener("click", () => {
        const outputVal = document.getElementById("output-text").value;
        if (!outputVal) {
            showToast("لا توجد نتيجة لإعادة استخدامها.", "error");
            return;
        }
        inputText.value = outputVal;
        document.getElementById("output-text").value = "";
        updateLiveCounter();
        showToast("تم نقل النتيجة إلى خانة الإدخال.", "success");
    });

    clearHistoryBtn.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEYS.HISTORY);
        renderHistory();
        showToast("تم مسح سجل العمليات.", "success");
    });
}

function updateLiveCounter() {
    const length = document.getElementById("input-text").value.length;
    document.getElementById("live-input-count").textContent = `${length} حرف`;
}

async function executeOperation() {
    const text = document.getElementById("input-text").value;
    const shift = document.getElementById("shift-input").value;

    try {
        const response = await fetch("/api/process", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                tool: currentTool,
                text: text,
                mode: currentMode,
                shift: shift
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            showToast(data.error || "حدث خطأ أثناء التنفيذ.", "error");
            return;
        }

        if (data.type === "stats") {
            renderStats(data.result);
            saveToHistory(currentTool, "تحليل نصي", text, `كلمات: ${data.result.words_count} | أحرف: ${data.result.total_chars}`);
        } else {
            document.getElementById("output-text").value = data.result;
            const modeLabel = TOOLS_CONFIG[currentTool].hasMode
                ? (currentMode === "encode" ? "تشفير/ترميز" : "فك التشفير")
                : "تحويل";
            saveToHistory(currentTool, modeLabel, text, data.result);
        }

        showToast("تمت العملية بنجاح!", "success");
    } catch {
        showToast("تعذر الاتصال بالخادم المحلي.", "error");
    }
}

function renderStats(stats) {
    document.getElementById("stat-total-chars").textContent = stats.total_chars;
    document.getElementById("stat-no-spaces").textContent = stats.chars_no_spaces;
    document.getElementById("stat-words").textContent = stats.words_count;
    document.getElementById("stat-digits").textContent = stats.digits_count;
    document.getElementById("stat-special").textContent = stats.special_chars_count;
    document.getElementById("stat-most-common").textContent = stats.most_common_char;
    document.getElementById("stat-most-count").textContent = `${stats.most_common_count} مرة`;
}

function resetStatsCards() {
    document.getElementById("stat-total-chars").textContent = "0";
    document.getElementById("stat-no-spaces").textContent = "0";
    document.getElementById("stat-words").textContent = "0";
    document.getElementById("stat-digits").textContent = "0";
    document.getElementById("stat-special").textContent = "0";
    document.getElementById("stat-most-common").textContent = "-";
    document.getElementById("stat-most-count").textContent = "0 مرة";
}

function saveToHistory(toolKey, actionLabel, inputSample, outputSample) {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || "[]");
    const entry = {
        toolKey: toolKey,
        toolTitle: TOOLS_CONFIG[toolKey].title,
        action: actionLabel,
        input: inputSample.slice(0, 60),
        output: String(outputSample).slice(0, 60),
        fullInput: inputSample,
        timestamp: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })
    };

    const updated = [entry, ...existing].slice(0, 5);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    renderHistory();
}

function renderHistory() {
    const container = document.getElementById("history-list");
    const items = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || "[]");

    if (!items.length) {
        container.innerHTML = `<p class="empty-history">لا توجد عمليات مسجلة بعد. ابدأ بتجربة إحدى الأدوات!</p>`;
        return;
    }

    container.innerHTML = items.map((item, idx) => `
        <div class="history-item">
            <div class="history-meta">
                <span class="history-badge">${item.toolTitle} • ${item.action} (${item.timestamp})</span>
                <span class="history-snippet">المدخل: ${escapeHtml(item.input)} ➔ النتيجة: ${escapeHtml(item.output)}</span>
            </div>
            <button class="btn-small" onclick="restoreHistoryItem(${idx})">استعادة المدخل</button>
        </div>
    `).join("");
}

function restoreHistoryItem(index) {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || "[]");
    const target = items[index];
    if (!target) return;

    currentTool = target.toolKey;
    document.querySelectorAll(".tool-item").forEach((item) => {
        item.classList.toggle("active", item.getAttribute("data-tool") === currentTool);
    });
    updateToolUI();
    document.getElementById("input-text").value = target.fullInput;
    updateLiveCounter();
    showToast("تمت استعادة العملية من السجل.", "success");
}

function escapeHtml(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function showToast(message, type) {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3200);
}
