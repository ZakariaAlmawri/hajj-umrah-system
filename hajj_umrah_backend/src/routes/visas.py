from flask import Blueprint, request, jsonify, current_app
from src.models.user import db
from src.models.visa import Visa, VisaStatus, VisaType
from src.models.visa_document import VisaDocument
from src.models.visa_history import VisaHistory
from src.models.customer import Customer
from src.models.group import Group
from src.models.trip import Trip
from sqlalchemy.exc import IntegrityError
from datetime import datetime, date
import os
from werkzeug.utils import secure_filename

visas_bp = Blueprint('visas', __name__)

# جلب جميع التأشيرات
@visas_bp.route('/visas', methods=['GET'])
def get_visas():
    try:
        # معاملات البحث والتصفية
        customer_name = request.args.get('customer_name', '')
        passport_number = request.args.get('passport_number', '')
        visa_type = request.args.get('visa_type', '')
        status = request.args.get('status', '')
        group_id = request.args.get('group_id', '')
        trip_id = request.args.get('trip_id', '')
        
        # بناء الاستعلام
        query = Visa.query
        
        if customer_name:
            query = query.join(Customer).filter(Customer.name.ilike(f'%{customer_name}%'))
        
        if passport_number:
            query = query.filter(Visa.passport_number.ilike(f'%{passport_number}%'))
        
        if visa_type:
            query = query.filter(Visa.visa_type == VisaType(visa_type))
        
        if status:
            query = query.filter(Visa.status == VisaStatus(status))
        
        if group_id:
            query = query.filter(Visa.group_id == int(group_id))
        
        if trip_id:
            query = query.filter(Visa.trip_id == int(trip_id))
        
        visas = query.order_by(Visa.created_at.desc()).all()
        return jsonify({'visas': [visa.to_dict() for visa in visas]}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# إنشاء تأشيرة جديدة
@visas_bp.route('/visas', methods=['POST'])
def create_visa():
    try:
        data = request.get_json()
        
        # التحقق من الحقول المطلوبة
        required_fields = ['customer_id', 'visa_type', 'passport_number', 'submission_date']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'الحقول المطلوبة مفقودة'}), 400
        
        # التحقق من وجود العميل
        customer = Customer.query.get(data['customer_id'])
        if not customer:
            return jsonify({'error': 'العميل غير موجود'}), 404
        
        # إنشاء التأشيرة الجديدة
        new_visa = Visa(
            customer_id=data['customer_id'],
            group_id=data.get('group_id'),
            trip_id=data.get('trip_id'),
            visa_type=VisaType(data['visa_type']),
            passport_number=data['passport_number'],
            submission_date=datetime.fromisoformat(data['submission_date']).date(),
            notes=data.get('notes')
        )
        
        db.session.add(new_visa)
        db.session.commit()
        
        # إضافة سجل في التاريخ
        history = VisaHistory(
            visa_id=new_visa.id,
            user_id=1,  # يجب الحصول على المستخدم الحالي من الجلسة
            status_to='pending',
            change_reason='إنشاء تأشيرة جديدة'
        )
        db.session.add(history)
        db.session.commit()
        
        return jsonify(new_visa.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
    
@visas_bp.route('/visas/<int:visa_id>', methods=['PUT'])
def update_visa(visa_id):
    try:
        visa = Visa.query.get_or_404(visa_id)
        data = request.get_json()

        # تحديث الحقول
        visa.customer_id = data.get('customer_id', visa.customer_id)
        visa.group_id = data.get('group_id', visa.group_id)
        visa.trip_id = data.get('trip_id', visa.trip_id)
        visa.visa_type = VisaType(data.get('visa_type', visa.visa_type.value))
        visa.passport_number = data.get('passport_number', visa.passport_number)
        if 'submission_date' in data and data['submission_date']:
            visa.submission_date = datetime.fromisoformat(data['submission_date']).date()
        visa.notes = data.get('notes', visa.notes)
        visa.updated_at = datetime.utcnow()

        # --- [بداية التصحيح] ---
        # بما أن الحالة لم تتغير، نسجل الحالة الحالية كـ "قبل" و "بعد"
        current_status = visa.status.value

        # إضافة سجل في التاريخ
        history = VisaHistory(
            visa_id=visa.id,
            user_id=1,  # يجب الحصول على المستخدم الحالي من الجلسة
            status_from=current_status,    # <-- هذا السطر جديد
            status_to=current_status,      # <-- هذا السطر جديد
            change_reason='تحديث بيانات التأشيرة'
        )
        # --- [نهاية التصحيح] ---
        
        db.session.add(history)
        db.session.commit()

        return jsonify(visa.to_dict()), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# تحديث حالة التأشيرة
@visas_bp.route('/visas/<int:visa_id>/status', methods=['PUT'])
def update_visa_status(visa_id):
    try:
        visa = Visa.query.get_or_404(visa_id)
        data = request.get_json()
        
        old_status = visa.status.value
        new_status = data.get('status')
        change_reason = data.get('change_reason', '')
        notes = data.get('notes', '')
        
        if not new_status:
            return jsonify({'error': 'الحالة الجديدة مطلوبة'}), 400
        
        # تحديث حالة التأشيرة
        visa.status = VisaStatus(new_status)
        
        # إضافة تاريخ الاعتماد إذا كانت الحالة معتمدة
        if new_status == 'approved' and not visa.approval_date:
            visa.approval_date = date.today()
            visa.visa_number = data.get('visa_number')
        
        visa.updated_at = datetime.utcnow()
        
        # إضافة سجل في التاريخ
        history = VisaHistory(
            visa_id=visa.id,
            user_id=1,  # يجب الحصول على المستخدم الحالي من الجلسة
            status_from=old_status,
            status_to=new_status,
            change_reason=change_reason,
            notes=notes
        )
        
        db.session.add(history)
        db.session.commit()
        
        return jsonify(visa.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# جلب تفاصيل تأشيرة محددة
@visas_bp.route('/visas/<int:visa_id>', methods=['GET'])
def get_visa(visa_id):
    try:
        visa = Visa.query.get_or_404(visa_id)
        visa_data = visa.to_dict()
        
        # إضافة المستندات
        visa_data['documents'] = [doc.to_dict() for doc in visa.documents]
        
        # إضافة التاريخ
        visa_data['history'] = [h.to_dict() for h in visa.history]
        
        return jsonify(visa_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# رفع مستند للتأشيرة
@visas_bp.route('/visas/<int:visa_id>/documents', methods=['POST'])
def upload_visa_document(visa_id):
    try:
        visa = Visa.query.get_or_404(visa_id)
        
        if 'file' not in request.files:
            return jsonify({'error': 'لم يتم اختيار ملف'}), 400
        
        file = request.files['file']
        document_type = request.form.get('document_type', 'other')
        
        if file.filename == '':
            return jsonify({'error': 'لم يتم اختيار ملف'}), 400
        
        # --- [بداية التصحيح] ---
        # 1. نحصل على الاسم الأصلي الآمن للملف
        original_filename = secure_filename(file.filename)
        
        # 2. ننشئ الاسم الجديد الذي سيتم حفظ الملف به
        new_filename = f"{visa_id}_{document_type}_{original_filename}"
        
        # 3. نحدد مسار الحفظ الكامل
        upload_folder = os.path.join(current_app.root_path, '..', 'uploads', 'visas')
        os.makedirs(upload_folder, exist_ok=True)
        file_path = os.path.join(upload_folder, new_filename)
        
        # 4. نحفظ الملف بالاسم الجديد
        file.save(file_path)
        
        # 5. ننشئ سجل المستند في قاعدة البيانات مع الاسم الجديد والصحيح
        document = VisaDocument(
            visa_id=visa_id,
            document_type=document_type,
            file_path=file_path,
            file_name=new_filename,  # <-- هذا هو التغيير الحاسم
            file_size=os.path.getsize(file_path)
        )
        # --- [نهاية التصحيح] ---
        
        db.session.add(document)
        db.session.commit()
        
        return jsonify(document.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# جلب إحصائيات التأشيرات
@visas_bp.route('/visas/stats', methods=['GET'])
def get_visa_stats():
    try:
        total_visas = Visa.query.count()
        pending_visas = Visa.query.filter_by(status=VisaStatus.PENDING).count()
        approved_visas = Visa.query.filter_by(status=VisaStatus.APPROVED).count()
        rejected_visas = Visa.query.filter_by(status=VisaStatus.REJECTED).count()
        
        hajj_visas = Visa.query.filter_by(visa_type=VisaType.HAJJ).count()
        umrah_visas = Visa.query.filter_by(visa_type=VisaType.UMRAH).count()
        
        return jsonify({
            'total_visas': total_visas,
            'pending_visas': pending_visas,
            'approved_visas': approved_visas,
            'rejected_visas': rejected_visas,
            'hajj_visas': hajj_visas,
            'umrah_visas': umrah_visas
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
@visas_bp.route('/visas/<int:visa_id>/approve', methods=['POST'])
def approve_visa_with_document(visa_id):
    try:
        visa = Visa.query.get_or_404(visa_id)
        
        # التأكد من وجود ملف في الطلب
        if 'file' not in request.files:
            return jsonify({'error': 'ملف التأشيرة المعتمدة مطلوب'}), 400

        file = request.files['file']
        visa_number = request.form.get('visa_number')
        change_reason = request.form.get('change_reason', 'تمت الموافقة على التأشيرة')

        if not visa_number:
            return jsonify({'error': 'رقم التأشيرة مطلوب'}), 400
        if file.filename == '':
            return jsonify({'error': 'لم يتم اختيار ملف'}), 400

        # حفظ الملف بنفس المنطق السابق
        original_filename = secure_filename(file.filename)
        new_filename = f"{visa_id}_approved_{original_filename}"
        
        upload_folder = os.path.join(current_app.root_path, '..', 'uploads', 'visas')
        os.makedirs(upload_folder, exist_ok=True)
        file_path = os.path.join(upload_folder, new_filename)
        file.save(file_path)

        # --- تحديث بيانات التأشيرة ---
        old_status = visa.status.value
        visa.status = VisaStatus.APPROVED
        visa.visa_number = visa_number
        visa.approval_date = date.today()
        visa.document_path = file_path # <-- هذا هو التغيير الحاسم: نحفظ مسار الملف الرسمي
        visa.updated_at = datetime.utcnow()

        # إضافة سجل في التاريخ
        history = VisaHistory(
            visa_id=visa.id,
            user_id=1, # يفترض الحصول عليه من الجلسة
            status_from=old_status,
            status_to='approved',
            change_reason=change_reason,
        )
        db.session.add(history)
        db.session.commit()

        return jsonify(visa.to_dict()), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500