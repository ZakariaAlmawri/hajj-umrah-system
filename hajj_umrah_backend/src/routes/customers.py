from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.customer import Customer
from sqlalchemy.exc import IntegrityError
from datetime import datetime
import os
import uuid
from werkzeug.utils import secure_filename

customers_bp = Blueprint('customers', __name__)

# --- [إضافة] إعدادات رفع الملفات ---
UPLOAD_FOLDER = os.path.join(os.getcwd(), 'src', 'static', 'uploads', 'customers')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@customers_bp.route('/customers', methods=['GET'])
def get_customers():
    customers = Customer.query.order_by(Customer.name).all()
    return jsonify({'customers': [c.to_dict() for c in customers]})

@customers_bp.route('/customers', methods=['POST'])
def create_customer():
    # --- [تعديل] استقبال البيانات من form بدلاً من json ---
    data = request.form
    if not data or not data.get('name') or not data.get('phone'):
        return jsonify({'error': 'Name and phone are required fields'}), 400

    image_filename = None
    # --- [تعديل] منطق التعامل مع الملف المرفوع ---
    if 'image' in request.files:
        file = request.files['image']
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            unique_filename = str(uuid.uuid4()) + os.path.splitext(filename)[1]
            file.save(os.path.join(UPLOAD_FOLDER, unique_filename))
            image_filename = unique_filename

    new_customer = Customer(
        name=data['name'],
        phone=data['phone'],
        national_id=data.get('national_id'),
        email=data.get('email'),
        address=data.get('address'),
        date_of_birth=datetime.fromisoformat(data['date_of_birth']).date() if data.get('date_of_birth') else None,
        gender=data.get('gender'),
        passport_number=data.get('passport_number'),
        image_url=image_filename # حفظ اسم الملف في القاعدة
    )
    
    try:
        db.session.add(new_customer)
        db.session.commit()
        return jsonify({'message': 'Customer created successfully', 'customer': new_customer.to_dict()}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Customer with this National ID, Email, or Passport already exists.'}), 409
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@customers_bp.route('/customers/<int:customer_id>', methods=['PUT'])
def update_customer(customer_id):
    customer = Customer.query.get_or_404(customer_id)
    data = request.form

    # --- [تعديل] منطق تحديث الصورة ---
    if 'image' in request.files:
        file = request.files['image']
        if file and allowed_file(file.filename):
            # حذف الصورة القديمة إذا كانت موجودة
            if customer.image_url:
                old_path = os.path.join(UPLOAD_FOLDER, customer.image_url)
                if os.path.exists(old_path):
                    os.remove(old_path)
            
            # حفظ الصورة الجديدة
            filename = secure_filename(file.filename)
            unique_filename = str(uuid.uuid4()) + os.path.splitext(filename)[1]
            file.save(os.path.join(UPLOAD_FOLDER, unique_filename))
            customer.image_url = unique_filename

    customer.name = data.get('name', customer.name)
    customer.phone = data.get('phone', customer.phone)
    customer.national_id = data.get('national_id', customer.national_id)
    customer.email = data.get('email', customer.email)
    customer.address = data.get('address', customer.address)
    customer.date_of_birth = datetime.fromisoformat(data['date_of_birth']).date() if data.get('date_of_birth') else customer.date_of_birth
    customer.gender = data.get('gender', customer.gender)
    customer.passport_number = data.get('passport_number', customer.passport_number)
    customer.status = data.get('status', customer.status)
    
    try:
        db.session.commit()
        return jsonify({'message': 'Customer updated successfully', 'customer': customer.to_dict()})
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Update failed due to duplicate National ID, Email, or Passport.'}), 409

# --- (دالة الحذف والبحث تبقى كما هي دون تغيير) ---
@customers_bp.route('/customers/<int:customer_id>', methods=['DELETE'])
def delete_customer(customer_id):
    customer = Customer.query.get_or_404(customer_id)
    # حذف الصورة المرتبطة بالعميل قبل حذف العميل نفسه
    if customer.image_url:
        image_path = os.path.join(UPLOAD_FOLDER, customer.image_url)
        if os.path.exists(image_path):
            os.remove(image_path)
    db.session.delete(customer)
    db.session.commit()
    return jsonify({'message': 'Customer deleted successfully'})

@customers_bp.route('/customers/search', methods=['GET'])
def search_customers():
    query = request.args.get('q', '')
    if not query:
        return jsonify({'customers': []})
    search_term = f"%{query}%"
    customers = Customer.query.filter(
        db.or_(
            Customer.name.ilike(search_term),
            Customer.phone.ilike(search_term),
            Customer.national_id.ilike(search_term)
        )
    ).limit(10).all()
    return jsonify({'customers': [c.to_dict() for c in customers]})