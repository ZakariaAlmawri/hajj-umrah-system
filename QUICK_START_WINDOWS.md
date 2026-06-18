# دليل البدء السريع - Windows

## خطوات سريعة للتشغيل (15 دقيقة)

### 1. تحميل البرامج المطلوبة (5 دقائق)

#### أ) Python 3.11
```
https://www.python.org/downloads/windows/
⚠️ مهم: تفعيل "Add Python to PATH"
```

#### ب) Node.js 18 LTS
```
https://nodejs.org/en/download/
```

#### ج) PostgreSQL 15
```
https://www.postgresql.org/download/windows/
⚠️ تذكر كلمة مرور postgres
```

#### د) VS Code
```
https://code.visualstudio.com/
```

### 2. إعداد قاعدة البيانات (3 دقائق)

1. افتح pgAdmin 4
2. أنشئ قاعدة بيانات جديدة: `hajj_umrah_db`
3. أنشئ مستخدم: `hajj_user` بكلمة مرور: `hajj_password123`
4. افتح Query Tool ونفذ محتوى ملف `database/schema.sql`

### 3. تشغيل النظام (7 دقائق)

#### أ) فتح المشروع في VS Code
```cmd
# افتح Command Prompt
cd C:\path\to\hajj-umrah-system
code .
```

#### ب) إعداد الخلفية
```cmd
# في VS Code Terminal
cd hajj_umrah_backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python src/main.py
```

#### ج) إعداد الواجهة الأمامية (Terminal جديد)
```cmd
cd ..
npm install --legacy-peer-deps
npm run dev
```

### 4. اختبار النظام

- الخلفية: http://localhost:5000
- الواجهة الأمامية: http://localhost:5173

## أوامر سريعة للتشغيل اليومي

### ملف batch للتشغيل السريع

أنشئ ملف `start_system.bat`:

```batch
@echo off
echo Starting Hajj Umrah Management System...

echo Starting Backend...
start cmd /k "cd hajj_umrah_backend && venv\Scripts\activate && python src/main.py"

timeout /t 5

echo Starting Frontend...
start cmd /k "npm run dev"

echo System started successfully!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
pause
```

### ملف PowerShell للتشغيل السريع

أنشئ ملف `start_system.ps1`:

```powershell
Write-Host "Starting Hajj Umrah Management System..." -ForegroundColor Green

# Start Backend
Write-Host "Starting Backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd hajj_umrah_backend; .\venv\Scripts\Activate.ps1; python src/main.py"

# Wait a bit
Start-Sleep -Seconds 5

# Start Frontend
Write-Host "Starting Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"

Write-Host "System started successfully!" -ForegroundColor Green
Write-Host "Backend: http://localhost:5000" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Cyan
```

## حل المشاكل السريع

### Python لا يعمل
```cmd
# تحقق من التثبيت
python --version

# إذا لم يعمل، أضف إلى PATH:
# Windows Key + R → sysdm.cpl → Advanced → Environment Variables
# أضف مسار Python إلى PATH
```

### npm لا يعمل
```cmd
# إعادة تثبيت Node.js
# تحميل من nodejs.org وإعادة التثبيت
```

### خطأ في PostgreSQL
```cmd
# تأكد من تشغيل الخدمة
# Windows Key + R → services.msc
# ابحث عن postgresql وتأكد من تشغيلها
```

### خطأ في البيئة الافتراضية
```powershell
# في PowerShell كمدير
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## إعدادات VS Code السريعة

### إضافات مطلوبة:
- Python (Microsoft)
- ES7+ React/Redux/React-Native snippets
- Auto Rename Tag

### إعدادات سريعة:
1. `Ctrl+Shift+P` → "Python: Select Interpreter"
2. اختر `hajj_umrah_backend\venv\Scripts\python.exe`

## اختبار سريع للنظام

### 1. اختبار الخلفية
```
http://localhost:5000
انقر على "عرض جميع الوكلاء"
```

### 2. اختبار قاعدة البيانات
```
في pgAdmin → hajj_umrah_db → Tables
يجب أن ترى جداول: agents, suppliers, agent_invoices, purchase_invoices
```

### 3. اختبار الواجهة الأمامية
```
http://localhost:5173
يجب أن ترى واجهة النظام
```

## نصائح سريعة

### للتطوير:
- استخدم `Ctrl+`` لفتح Terminal في VS Code
- استخدم `F5` لتشغيل Python مع التصحيح
- استخدم `Ctrl+C` لإيقاف الخوادم

### للنسخ الاحتياطي:
```cmd
# نسخ احتياطي لقاعدة البيانات
pg_dump -h localhost -U hajj_user hajj_umrah_db > backup.sql
```

### للتحديث:
```cmd
# تحديث المتطلبات
cd hajj_umrah_backend
venv\Scripts\activate
pip install --upgrade -r requirements.txt

# تحديث Node packages
cd ..
npm update
```

هذا الدليل يتيح لك تشغيل النظام بسرعة على Windows!

