from flask import Blueprint, request, jsonify, session
from src.models.user import db, User
from src.models.suppliers import Supplier
from datetime import datetime

suppliers_bp = Blueprint('suppliers', __name__)

def require_auth():
    """Check if user is authenticated"""
    user_id = session.get('user_id')
    if not user_id:
        return None
    return User.query.get(user_id)

@suppliers_bp.route('/suppliers', methods=['GET'])
def get_suppliers():
    """Get all suppliers"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        suppliers = Supplier.query.order_by(Supplier.name).all()
        return jsonify([supplier.to_dict() for supplier in suppliers]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@suppliers_bp.route('/suppliers/<int:supplier_id>', methods=['GET'])
def get_supplier(supplier_id):
    """Get a specific supplier"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        supplier = Supplier.query.get_or_404(supplier_id)
        return jsonify(supplier.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@suppliers_bp.route('/suppliers', methods=['POST'])
def create_supplier():
    """Create a new supplier"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        data = request.get_json()
        
        # --- الإصلاح 1: تعديل الحقول المطلوبة لتطابق المودل ---
        required_fields = ['name', 'phone']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'Field {field} is required'}), 400
        
        # --- الإصلاح 2: إنشاء الكائن بالأسماء الصحيحة للحقول ---
        supplier = Supplier(
            name=data['name'],
            email=data.get('email'),
            phone=data['phone'],
            address=data.get('address'),
            contact_person=data.get('contact_person'),
            service_type=data.get('service_type'), # تم التصحيح من type
            payment_terms=data.get('payment_terms'),
            notes=data.get('notes')
        )
        
        db.session.add(supplier)
        db.session.commit()
        
        return jsonify(supplier.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@suppliers_bp.route('/suppliers/<int:supplier_id>', methods=['PUT'])
def update_supplier(supplier_id):
    """Update an existing supplier"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        supplier = Supplier.query.get_or_404(supplier_id)
        data = request.get_json()
        
        # --- الإصلاح 3: تحديث الحقول الصحيحة فقط ---
        supplier.name = data.get('name', supplier.name)
        supplier.email = data.get('email', supplier.email)
        supplier.phone = data.get('phone', supplier.phone)
        supplier.address = data.get('address', supplier.address)
        supplier.contact_person = data.get('contact_person', supplier.contact_person)
        supplier.service_type = data.get('service_type', supplier.service_type) # تم التصحيح
        supplier.payment_terms = data.get('payment_terms', supplier.payment_terms)
        supplier.notes = data.get('notes', supplier.notes)
        supplier.is_active = data.get('is_active', supplier.is_active)
        
        supplier.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify(supplier.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@suppliers_bp.route('/suppliers/<int:supplier_id>', methods=['DELETE'])
def delete_supplier(supplier_id):
    """Delete a supplier"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        supplier = Supplier.query.get_or_404(supplier_id)
        db.session.delete(supplier)
        db.session.commit()
        
        return jsonify({'message': 'Supplier deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# ... باقي الدوال يمكن أن تبقى كما هي ...

@suppliers_bp.route('/suppliers/search', methods=['GET'])
def search_suppliers():
    """Search suppliers by name, company name, email, or phone"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        query = request.args.get('q', '')
        if not query:
            return jsonify([]), 200
        
        suppliers = Supplier.query.filter(
            Supplier.is_active == True,
            db.or_(
                Supplier.name.ilike(f'%{query}%'),
                Supplier.company_name.ilike(f'%{query}%'),
                Supplier.email.ilike(f'%{query}%'),
                Supplier.phone.ilike(f'%{query}%')
            )
        ).all()
        
        return jsonify([supplier.to_dict() for supplier in suppliers]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@suppliers_bp.route('/suppliers/by-category/<category>', methods=['GET'])
def get_suppliers_by_category(category):
    """Get suppliers by category"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        if category not in ['hotels', 'transportation', 'catering', 'other']:
            return jsonify({'error': 'Invalid category'}), 400
        
        suppliers = Supplier.query.filter_by(category=category, is_active=True).all()
        return jsonify([supplier.to_dict() for supplier in suppliers]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

