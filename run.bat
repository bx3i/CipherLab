@echo off
chcp 65001 >nul
title CipherLab - Encryption & Decryption Laboratory

echo ==================================================
echo   CipherLab - Encryption ^& Decryption Laboratory
echo ==================================================
echo.

where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [خطأ] لم يتم العثور على Python في النظام.
    echo الرجاء تثبيت Python 3 من الرابط: https://www.python.org/downloads/
    echo وتأكد من تفعيل خيار "Add Python to PATH" أثناء التثبيت.
    pause
    exit /b 1
)

if not exist "venv" (
    echo [1/3] جاري إنشاء البيئة الافتراضية للمشروع...
    python -m venv venv
    if %errorlevel% neq 0 (
        echo [خطأ] فشل إنشاء البيئة الافتراضية.
        pause
        exit /b 1
    )
) else (
    echo [1/3] البيئة الافتراضية موجودة مسبقاً.
)

call venv\Scripts\activate.bat

echo [2/3] جاري التحقق من المكتبات وتثبيت المتطلبات...
pip install -q -r requirements.txt
if %errorlevel% neq 0 (
    echo [خطأ] فشل تثبيت المكتبات من requirements.txt.
    pause
    exit /b 1
)

echo [3/3] تم تشغيل الخادم بنجاح!
echo.
echo ==================================================
echo   افتح المتصفح وانتقل إلى الرابط التالي:
echo   http://127.0.0.1:5000
echo.
echo   لإيقاف الخادم اضغط Ctrl + C داخل هذه النافذة
echo ==================================================
echo.

python app.py
pause
