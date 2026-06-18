# دليل التثبيت المفصل - نظام إدارة الحج والعمرة

## خطوات التثبيت خطوة بخطوة

### المرحلة الأولى: إعداد البيئة

#### 1. تحديث النظام
```bash
# على Ubuntu/Debian
sudo apt update && sudo apt upgrade -y

# على CentOS/RHEL
sudo yum update -y
```

#### 2. تثبيت Python 3.11
```bash
# على Ubuntu 22.04+
sudo apt install python3.11 python3.11-venv python3.11-dev python3-pip -y

# على Ubuntu 20.04 (إضافة مستودع)
sudo add-apt-repository ppa:deadsnakes/ppa
sudo apt update
sudo apt install python3.11 python3.11-venv python3.11-dev -y

# التحقق من الإصدار
python3.11 --version
```

#### 3. تثبيت Node.js 18+
```bash
# طريقة 1: باستخدام NodeSource
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# طريقة 2: باستخدام snap
sudo snap install node --classic

# التحقق من الإصدار
node --version
npm --version
```

### المرحلة الثانية: تثبيت وإعداد PostgreSQL

#### 1. تثبيت PostgreSQL
```bash
# على Ubuntu
sudo apt install postgresql postgresql-contrib postgresql-client -y

# على CentOS/RHEL
sudo yum install postgresql-server postgresql-contrib -y
sudo postgresql-setup initdb
```

#### 2. تشغيل وتفعيل PostgreSQL
```bash
sudo systemctl start postgresql
sudo systemctl enable postgresql
sudo systemctl status postgresql
```

#### 3. إعداد المستخدم وقاعدة البيانات
```bash
# الدخول كمستخدم postgres
sudo -u postgres psql

# داخل PostgreSQL shell
CREATE DATABASE hajj_umrah_db;
CREATE USER hajj_user WITH PASSWORD 'hajj_password123';
GRANT ALL PRIVILEGES ON DATABASE hajj_umrah_db TO hajj_user;
ALTER USER hajj_user CREATEDB;
\q
```

#### 4. إعداد الاتصال (اختياري)
```bash
# تحرير ملف pg_hba.conf للسماح بالاتصالات المحلية
sudo nano /etc/postgresql/14/main/pg_hba.conf

# إضافة أو تعديل السطر التالي:
# local   all             hajj_user                               md5

# إعادة تشغيل PostgreSQL
sudo systemctl restart postgresql
```

### المرحلة الثالثة: تحضير المشروع

#### 1. إنشاء مجلد المشروع
```bash
mkdir -p /opt/hajj-umrah-system
cd /opt/hajj-umrah-system

# أو في مجلد المستخدم
mkdir -p ~/hajj-umrah-system
cd ~/hajj-umrah-system
```

#### 2. نسخ ملفات المشروع
```bash
# نسخ جميع الملفات من المجلد المضغوط
# أو استخدام git إذا كان متوفراً
# git clone [repository-url] .
```

### المرحلة الرابعة: إعداد قاعدة البيانات

#### 1. تشغيل ملف إنشاء الجداول
```bash
# التأكد من وجود ملف schema.sql
ls -la database/schema.sql

# تشغيل الملف
PGPASSWORD=hajj_password123 psql -h localhost -U hajj_user -d hajj_umrah_db -f database/schema.sql
```

#### 2. التحقق من إنشاء الجداول
```bash
PGPASSWORD=hajj_password123 psql -h localhost -U hajj_user -d hajj_umrah_db -c "\dt"
```

### المرحلة الخامسة: إعداد الخلفية (Backend)

#### 1. الانتقال إلى مجلد الخلفية
```bash
cd hajj_umrah_backend
```

#### 2. إنشاء البيئة الافتراضية
```bash
python3.11 -m venv venv

# تفعيل البيئة
source venv/bin/activate

# التحقق من تفعيل البيئة
which python
```

#### 3. تثبيت المتطلبات
```bash
# تحديث pip
pip install --upgrade pip

# تثبيت المتطلبات
pip install -r requirements.txt

# التحقق من التثبيت
pip list
```

#### 4. اختبار تشغيل الخلفية
```bash
python src/main.py
```

### المرحلة السادسة: إعداد الواجهة الأمامية

#### 1. العودة إلى المجلد الرئيسي
```bash
cd ..
```

#### 2. تثبيت متطلبات Node.js
```bash
# تثبيت المتطلبات
npm install --legacy-peer-deps

# أو باستخدام yarn
yarn install
```

#### 3. اختبار تشغيل الواجهة الأمامية
```bash
npm run dev
```

### المرحلة السابعة: إعداد خدمات النظام (اختياري)

#### 1. إنشاء خدمة systemd للخلفية
```bash
sudo nano /etc/systemd/system/hajj-backend.service
```

محتوى الملف:
```ini
[Unit]
Description=Hajj Umrah Backend Service
After=network.target postgresql.service

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/opt/hajj-umrah-system/hajj_umrah_backend
Environment=PATH=/opt/hajj-umrah-system/hajj_umrah_backend/venv/bin
ExecStart=/opt/hajj-umrah-system/hajj_umrah_backend/venv/bin/python src/main.py
Restart=always

[Install]
WantedBy=multi-user.target
```

#### 2. تفعيل وتشغيل الخدمة
```bash
sudo systemctl daemon-reload
sudo systemctl enable hajj-backend.service
sudo systemctl start hajj-backend.service
sudo systemctl status hajj-backend.service
```

### المرحلة الثامنة: إعداد Nginx (اختياري)

#### 1. تثبيت Nginx
```bash
sudo apt install nginx -y
```

#### 2. إعداد ملف التكوين
```bash
sudo nano /etc/nginx/sites-available/hajj-umrah
```

محتوى الملف:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /static/ {
        alias /opt/hajj-umrah-system/hajj_umrah_backend/src/static/;
    }
}
```

#### 3. تفعيل الموقع
```bash
sudo ln -s /etc/nginx/sites-available/hajj-umrah /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## اختبار التثبيت

### 1. اختبار قاعدة البيانات
```bash
PGPASSWORD=hajj_password123 psql -h localhost -U hajj_user -d hajj_umrah_db -c "SELECT version();"
```

### 2. اختبار الخلفية
```bash
curl http://localhost:5000/api/agents
```

### 3. اختبار الواجهة الأمامية
افتح المتصفح وانتقل إلى: http://localhost:5173

## استكشاف أخطاء التثبيت

### خطأ في PostgreSQL
```bash
# إذا فشل في الاتصال
sudo systemctl status postgresql
sudo journalctl -u postgresql

# إعادة تعيين كلمة مرور postgres
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'newpassword';"
```

### خطأ في Python
```bash
# إذا لم يتم العثور على python3.11
sudo apt install software-properties-common
sudo add-apt-repository ppa:deadsnakes/ppa
sudo apt update
sudo apt install python3.11
```

### خطأ في Node.js
```bash
# إزالة Node.js وإعادة التثبيت
sudo apt remove nodejs npm
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### خطأ في الأذونات
```bash
# إعطاء الأذونات المناسبة
sudo chown -R $USER:$USER /opt/hajj-umrah-system
chmod +x hajj_umrah_backend/venv/bin/*
```

## نصائح للأداء

### 1. تحسين PostgreSQL
```bash
sudo nano /etc/postgresql/14/main/postgresql.conf
```

إضافة:
```
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
```

### 2. تحسين Python
```bash
# تثبيت gunicorn للإنتاج
pip install gunicorn

# تشغيل مع gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 src.main:app
```

### 3. مراقبة الموارد
```bash
# مراقبة استخدام الذاكرة
free -h

# مراقبة استخدام القرص
df -h

# مراقبة العمليات
htop
```

## الأمان

### 1. إعداد جدار الحماية
```bash
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 5432  # PostgreSQL (فقط إذا كان مطلوباً)
```

### 2. تحديث كلمات المرور
```bash
# تغيير كلمة مرور قاعدة البيانات
sudo -u postgres psql -c "ALTER USER hajj_user PASSWORD 'new_secure_password';"
```

### 3. إعداد SSL (اختياري)
```bash
# تثبيت certbot
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

هذا الدليل يغطي جميع خطوات التثبيت بالتفصيل. تأكد من اتباع كل خطوة بعناية والتحقق من نجاح كل مرحلة قبل الانتقال إلى التالية.

