# دليل تشغيل النظام على Windows باستخدام VS Code

## المتطلبات الأساسية

### 1. تحميل وتثبيت البرامج المطلوبة

#### أ) Visual Studio Code
- تحميل من: https://code.visualstudio.com/
- تثبيت مع جميع الخيارات الافتراضية
- تأكد من تفعيل "Add to PATH"

#### ب) Python 3.11+
- تحميل من: https://www.python.org/downloads/windows/
- **مهم جداً**: تفعيل "Add Python to PATH" أثناء التثبيت
- اختيار "Install for all users" إذا أردت

#### ج) Node.js 18+
- تحميل من: https://nodejs.org/en/download/
- تثبيت النسخة LTS (Long Term Support)
- سيتم تثبيت npm تلقائياً

#### د) PostgreSQL 15+
- تحميل من: https://www.postgresql.org/download/windows/
- تذكر كلمة مرور المستخدم postgres
- تثبيت مع pgAdmin 4

#### هـ) Git (اختياري لكن مُوصى به)
- تحميل من: https://git-scm.com/download/win
- تثبيت مع الخيارات الافتراضية

## إعداد VS Code

### 1. تثبيت الإضافات المطلوبة

افتح VS Code واذهب إلى Extensions (Ctrl+Shift+X) وثبت:

```
- Python (Microsoft)
- Pylance (Microsoft)
- JavaScript and TypeScript Nightly (Microsoft)
- ES7+ React/Redux/React-Native snippets
- Auto Rename Tag
- Bracket Pair Colorizer 2
- GitLens (اختياري)
- PostgreSQL (Chris Kolkman)
- Thunder Client (اختياري لاختبار APIs)
```

### 2. إعداد Python في VS Code

1. اضغط `Ctrl+Shift+P`
2. اكتب "Python: Select Interpreter"
3. اختر Python 3.11 المثبت

## إعداد المشروع

### 1. إنشاء مجلد المشروع

```cmd
# افتح Command Prompt أو PowerShell
mkdir C:\hajj-umrah-system
cd C:\hajj-umrah-system
```

### 2. فتح المشروع في VS Code

```cmd
code .
```

أو:
- افتح VS Code
- File → Open Folder
- اختر مجلد `C:\hajj-umrah-system`

### 3. نسخ ملفات المشروع

انسخ جميع ملفات المشروع إلى مجلد `C:\hajj-umrah-system`

## إعداد قاعدة البيانات PostgreSQL

### 1. فتح pgAdmin 4

- ابحث عن pgAdmin 4 في قائمة Start
- أدخل كلمة مرور postgres

### 2. إنشاء قاعدة البيانات

1. انقر بالزر الأيمن على "Databases"
2. Create → Database
3. اسم قاعدة البيانات: `hajj_umrah_db`
4. Owner: postgres
5. Save

### 3. إنشاء مستخدم جديد

1. انقر بالزر الأيمن على "Login/Group Roles"
2. Create → Login/Group Role
3. General tab: Name = `hajj_user`
4. Definition tab: Password = `hajj_password123`
5. Privileges tab: فعّل جميع الصلاحيات
6. Save

### 4. تشغيل ملف إنشاء الجداول

1. انقر بالزر الأيمن على قاعدة البيانات `hajj_umrah_db`
2. Query Tool
3. افتح ملف `database/schema.sql`
4. انسخ المحتوى والصقه في Query Tool
5. اضغط F5 أو Execute

## إعداد الخلفية (Backend) في VS Code

### 1. فتح Terminal في VS Code

اضغط `Ctrl+`` (backtick) أو:
- View → Terminal

### 2. الانتقال إلى مجلد الخلفية

```cmd
cd hajj_umrah_backend
```

### 3. إنشاء البيئة الافتراضية

```cmd
python -m venv venv
```

### 4. تفعيل البيئة الافتراضية

```cmd
# في Command Prompt
venv\Scripts\activate

# في PowerShell
venv\Scripts\Activate.ps1
```

**ملاحظة**: إذا ظهر خطأ في PowerShell:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 5. تثبيت المتطلبات

```cmd
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 6. إعداد VS Code للمشروع

1. اضغط `Ctrl+Shift+P`
2. اكتب "Python: Select Interpreter"
3. اختر المفسر من مجلد `venv\Scripts\python.exe`

### 7. تشغيل الخلفية

```cmd
python src/main.py
```

يجب أن ترى:
```
* Running on http://127.0.0.1:5000
* Debug mode: on
```

## إعداد الواجهة الأمامية (Frontend)

### 1. فتح Terminal جديد

في VS Code:
- Terminal → New Terminal
- أو اضغط `Ctrl+Shift+``

### 2. العودة إلى المجلد الرئيسي

```cmd
cd ..
```

### 3. تثبيت متطلبات Node.js

```cmd
npm install --legacy-peer-deps
```

### 4. تشغيل الواجهة الأمامية

```cmd
npm run dev
```

يجب أن ترى:
```
Local:   http://localhost:5173/
Network: use --host to expose
```

## اختبار النظام

### 1. اختبار الخلفية

افتح متصفح واذهب إلى:
- http://localhost:5000 (صفحة اختبار API)

### 2. اختبار الواجهة الأمامية

افتح متصفح واذهب إلى:
- http://localhost:5173

### 3. اختبار قاعدة البيانات

في pgAdmin أو في Terminal:
```cmd
psql -h localhost -U hajj_user -d hajj_umrah_db
```

## إعداد VS Code للتطوير

### 1. إنشاء ملف إعدادات VS Code

إنشاء مجلد `.vscode` في جذر المشروع:

#### `.vscode/settings.json`
```json
{
    "python.defaultInterpreterPath": "./hajj_umrah_backend/venv/Scripts/python.exe",
    "python.terminal.activateEnvironment": true,
    "python.linting.enabled": true,
    "python.linting.pylintEnabled": true,
    "python.formatting.provider": "black",
    "editor.formatOnSave": true,
    "files.associations": {
        "*.jsx": "javascriptreact"
    },
    "emmet.includeLanguages": {
        "javascriptreact": "html"
    }
}
```

#### `.vscode/launch.json` (للتشغيل والتصحيح)
```json
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Python: Flask",
            "type": "python",
            "request": "launch",
            "program": "${workspaceFolder}/hajj_umrah_backend/src/main.py",
            "env": {
                "FLASK_ENV": "development"
            },
            "args": [],
            "jinja": true,
            "justMyCode": true
        },
        {
            "name": "npm: dev",
            "type": "node",
            "request": "launch",
            "cwd": "${workspaceFolder}",
            "runtimeExecutable": "npm",
            "runtimeArgs": ["run", "dev"]
        }
    ]
}
```

#### `.vscode/tasks.json` (للمهام السريعة)
```json
{
    "version": "2.0.0",
    "tasks": [
        {
            "label": "Start Backend",
            "type": "shell",
            "command": "python",
            "args": ["src/main.py"],
            "options": {
                "cwd": "${workspaceFolder}/hajj_umrah_backend"
            },
            "group": "build",
            "presentation": {
                "echo": true,
                "reveal": "always",
                "focus": false,
                "panel": "new"
            }
        },
        {
            "label": "Start Frontend",
            "type": "shell",
            "command": "npm",
            "args": ["run", "dev"],
            "options": {
                "cwd": "${workspaceFolder}"
            },
            "group": "build",
            "presentation": {
                "echo": true,
                "reveal": "always",
                "focus": false,
                "panel": "new"
            }
        }
    ]
}
```

## اختصارات مفيدة في VS Code

### اختصارات عامة
- `Ctrl+`` : فتح/إغلاق Terminal
- `Ctrl+Shift+`` : Terminal جديد
- `Ctrl+Shift+P` : Command Palette
- `Ctrl+P` : البحث عن ملف
- `Ctrl+Shift+E` : Explorer
- `Ctrl+Shift+F` : البحث في جميع الملفات

### اختصارات Python
- `F5` : تشغيل مع التصحيح
- `Ctrl+F5` : تشغيل بدون تصحيح
- `F9` : إضافة/إزالة نقطة توقف
- `F10` : خطوة واحدة
- `F11` : دخول إلى الدالة

### اختصارات JavaScript/React
- `Ctrl+Space` : IntelliSense
- `Alt+Shift+F` : تنسيق الكود
- `Ctrl+/` : تعليق/إلغاء تعليق

## استكشاف الأخطاء الشائعة

### 1. خطأ "python is not recognized"
```cmd
# تحقق من تثبيت Python
python --version

# إذا لم يعمل، أضف Python إلى PATH يدوياً:
# Control Panel → System → Advanced → Environment Variables
# أضف مسار Python إلى PATH
```

### 2. خطأ "npm is not recognized"
```cmd
# تحقق من تثبيت Node.js
node --version
npm --version

# إعادة تثبيت Node.js إذا لزم الأمر
```

### 3. خطأ في تفعيل البيئة الافتراضية
```powershell
# في PowerShell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 4. خطأ في الاتصال بقاعدة البيانات
- تأكد من تشغيل PostgreSQL service
- تحقق من كلمة المرور
- تأكد من إنشاء المستخدم والقاعدة

### 5. خطأ في منافذ الشبكة
```cmd
# تحقق من المنافذ المستخدمة
netstat -an | findstr :5000
netstat -an | findstr :5173
```

## نصائح للتطوير

### 1. استخدام Git في VS Code
```cmd
git init
git add .
git commit -m "Initial commit"
```

### 2. تنظيم الملفات
- استخدم Explorer في VS Code لتنظيم الملفات
- أنشئ مجلدات منفصلة للمكونات المختلفة

### 3. استخدام Thunder Client لاختبار APIs
- ثبت إضافة Thunder Client
- أنشئ طلبات HTTP لاختبار APIs

### 4. مراقبة الأخطاء
- استخدم Problems panel في VS Code
- راقب Terminal للأخطاء

## تشغيل النظام يومياً

### الطريقة السريعة:
1. افتح VS Code
2. افتح مجلد المشروع
3. افتح Terminal
4. شغل الأوامر:

```cmd
# Terminal 1 - Backend
cd hajj_umrah_backend
venv\Scripts\activate
python src/main.py

# Terminal 2 - Frontend  
npm run dev
```

### استخدام VS Code Tasks:
1. اضغط `Ctrl+Shift+P`
2. اكتب "Tasks: Run Task"
3. اختر "Start Backend" أو "Start Frontend"

هذا الدليل يغطي جميع ما تحتاجه لتشغيل النظام على Windows باستخدام VS Code بطريقة احترافية ومنظمة.

