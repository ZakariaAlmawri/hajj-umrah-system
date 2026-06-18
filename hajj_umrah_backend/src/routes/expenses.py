# src/routes/expenses.py
from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.expenses import Expense
from src.models.expense_category import ExpenseCategory
from src.decorators import login_required, permission_required
from sqlalchemy.exc import IntegrityError

expenses_bp = Blueprint('expenses', __name__)

@expenses_bp.route('/expenses', methods=['GET'])
@login_required
@permission_required('manage_financials')
def get_expenses():
    """الحصول على قائمة المصاريف مع البحث والترقيم"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '')
        
        query = Expense.query
        
        if search:
            query = query.filter(Expense.name.ilike(f'%{search}%'))
        
        query = query.order_by(Expense.created_at.desc())
        
        expenses_pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'expenses': [expense.to_dict() for expense in expenses_pagination.items],
            'total': expenses_pagination.total,
            'pages': expenses_pagination.pages,
            'current_page': page
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@expenses_bp.route('/expenses', methods=['POST'])
@login_required
@permission_required('manage_financials')
def create_expense():
    """إضافة مصروف جديد"""
    data = request.get_json()
    if not data.get('name'):
        return jsonify({'error': 'اسم المصروف مطلوب'}), 400
    
    new_expense = Expense(
        name=data['name'],
        description=data.get('description', ''),
        category=data.get('category', '')
    )
    db.session.add(new_expense)
    db.session.commit()
    return jsonify({'message': 'تم إضافة المصروف بنجاح', 'expense': new_expense.to_dict()}), 201

@expenses_bp.route('/expenses/<int:expense_id>', methods=['PUT'])
@login_required
@permission_required('manage_financials')
def update_expense(expense_id):
    """تحديث مصروف موجود"""
    try:
        expense = Expense.query.get_or_404(expense_id)
        data = request.get_json()
        
        if not data.get('name'):
            return jsonify({'error': 'اسم المصروف مطلوب'}), 400

        expense.name = data.get('name', expense.name)
        expense.description = data.get('description', expense.description)
        expense.category = data.get('category', expense.category)
        
        db.session.commit()
        return jsonify({'message': 'تم تحديث المصروف بنجاح', 'expense': expense.to_dict()})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@expenses_bp.route('/expenses/<int:expense_id>', methods=['DELETE'])
@login_required
@permission_required('manage_financials')
def delete_expense(expense_id):
    """حذف مصروف"""
    expense = Expense.query.get_or_404(expense_id)
    db.session.delete(expense)
    db.session.commit()
    return jsonify({'message': 'تم حذف المصروف بنجاح'})

# --- Expense Categories Routes ---
@expenses_bp.route('/expense-categories', methods=['GET'])
@login_required
def get_expense_categories():
    """الحصول على قائمة فئات المصاريف"""
    categories = ExpenseCategory.query.order_by(ExpenseCategory.name).all()
    return jsonify({'categories': [cat.to_dict() for cat in categories]})

@expenses_bp.route('/expense-categories', methods=['POST'])
@login_required
@permission_required('manage_financials')
def create_expense_category():
    """إضافة فئة مصروف جديدة"""
    data = request.get_json()
    if not data or not data.get('name'):
        return jsonify({'error': 'اسم الفئة مطلوب'}), 400

    category_name = data['name'].strip()
    
    try:
        new_category = ExpenseCategory(name=category_name)
        db.session.add(new_category)
        db.session.commit()
        return jsonify({
            'message': 'تمت إضافة الفئة بنجاح',
            'category': new_category.to_dict()
        }), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'هذه الفئة موجودة بالفعل'}), 409
