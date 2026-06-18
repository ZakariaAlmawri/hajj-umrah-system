from flask import Blueprint, request, jsonify, session
from src.models.user import db, User
from werkzeug.security import check_password_hash

auth_bp = Blueprint('auth_bp', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({'error': 'Username and password are required'}), 400

    user = User.query.filter_by(username=username).first()

    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid username or password'}), 401
    
    if not user.is_active:
        return jsonify({'error': 'User account is inactive'}), 403

    # تسجيل الدخول الناجح، قم بتخزين معرّف المستخدم في الجلسة
    session['user_id'] = user.id
    
    # --- >> الجزء الجديد والمهم << ---
    # تجميع كل الصلاحيات التي يمتلكها المستخدم من جميع أدواره
    user_permissions = set()
    for role in user.roles:
        for permission in role.permissions:
            user_permissions.add(permission.name)
            
    # إرجاع بيانات المستخدم مع قائمة الصلاحيات
    user_data = user.to_dict()
    user_data['permissions'] = list(user_permissions)

    return jsonify({'message': 'Login successful', 'user': user_data})


@auth_bp.route('/logout', methods=['POST'])
def logout():
    print(f"--- بدء عملية الخروج ---")
    print(f"حالة الجلسة قبل الخروج: {session}")
    
    # -->> التغيير هنا: استخدم clear() لضمان حذف الجلسة بالكامل <<--
    session.clear() 
    
    print(f"حالة الجلسة بعد الخروج: {session}")
    print(f"--- انتهاء عملية الخروج ---")
    return jsonify({'message': 'Logout successful'})

# في ملف src/routes/auth.py
@auth_bp.route('/check-session', methods=['GET'])
def check_session():
    # تعديل مؤقت لإجبار الخادم على إرجاع "غير مصادق عليه"
    return jsonify({'authenticated': False})