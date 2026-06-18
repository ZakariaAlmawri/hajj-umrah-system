# src/decorators.py
from functools import wraps
from flask import jsonify, session
from src.models.user import User

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function

def permission_required(permission_name):
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if 'user_id' not in session:
                return jsonify({'error': 'Authentication required'}), 401
            
            user = User.query.get(session['user_id'])
            if not user:
                 return jsonify({'error': 'User not found'}), 401

            # تحقق مما إذا كانت أي من أدوار المستخدم لديها الصلاحية المطلوبة
            for role in user.roles:
                for perm in role.permissions:
                    if perm.name == permission_name:
                        return f(*args, **kwargs)
            
            return jsonify({'error': 'Forbidden: You do not have the required permission'}), 403
        return decorated_function
    return decorator