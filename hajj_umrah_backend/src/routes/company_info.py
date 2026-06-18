from flask import Blueprint, request, jsonify
from src.models.company_info import db, CompanyInfo
import os
from werkzeug.utils import secure_filename

company_info_bp = Blueprint('company_info_bp', __name__)

# مسار مجلد رفع الملفات
UPLOAD_FOLDER = 'uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# GET و POST لمعلومات الشركة
@company_info_bp.route('/company-info', methods=['GET', 'POST'])
def handle_company_info():
    # سنفترض دائمًا أن معلومات الشركة لها id = 1
    info = CompanyInfo.query.get(1)
    
    if request.method == 'GET':
        if not info:
            # إذا لم تكن هناك بيانات، أرجع بيانات افتراضية
            return jsonify({}), 200
        return jsonify(info.to_dict())

    if request.method == 'POST':
        data = request.get_json()
        if not info:
            # إنشاء سجل جديد إذا لم يكن موجودًا
            info = CompanyInfo(id=1, **data)
            db.session.add(info)
        else:
            # تحديث السجل الموجود
            for key, value in data.items():
                setattr(info, key, value)
        
        db.session.commit()
        return jsonify(info.to_dict())

# POST لرفع الشعار
@company_info_bp.route('/company-info/upload-logo', methods=['POST'])
def upload_logo():
    if 'logo' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['logo']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    if file:
        filename = secure_filename(file.filename)
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)
        
        # تحديث مسار الشعار في قاعدة البيانات
        info = CompanyInfo.query.get(1)
        if not info:
            info = CompanyInfo(id=1)
            db.session.add(info)
            
        info.logo_url = f'/{filepath}' # المسار الذي سيتم استخدامه في الواجهة الأمامية
        db.session.commit()
        
        return jsonify({'logo_url': info.logo_url})

    return jsonify({'error': 'File upload failed'}), 500