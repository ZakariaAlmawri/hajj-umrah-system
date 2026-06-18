# src/routes/groups.py

from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.group import Group, group_members  # استيراد نموذج المجموعة الجديد والجدول الوسيط
from src.models.customer import Customer # استيراد نموذج الحجاج
from src.models.campaign import Campaign # استيراد نموذج الحملات
from src.models.transportation import Transportation # استيراد نموذج النقل
from ..models.trip import trip_groups # <-- Import the association table

from sqlalchemy.orm import joinedload
from datetime import datetime

# إنشاء Blueprint جديد خاص بالمجموعات
groups_bp = Blueprint('groups', __name__)

# --- 1. نقاط النهاية الخاصة بالمجموعات (Groups) ---

@groups_bp.route('/groups/available', methods=['GET'])
def get_available_groups():
    """Returns groups that are not yet assigned to any trip."""
    # Find all group IDs that are already in the trip_groups association table
    assigned_group_ids = db.session.query(trip_groups.c.group_id).distinct()
    
    # Query for groups whose IDs are NOT IN the list of assigned IDs
    available_groups = Group.query.filter(Group.id.notin_(assigned_group_ids)).all()
    
    return jsonify([group.to_dict() for group in available_groups])

@groups_bp.route('/groups', methods=['GET'])
def get_groups():
    """
    [GET] /api/groups
    جلب قائمة بجميع المجموعات مع تحميل البيانات المرتبطة بها.
    """
    try:
        # استخدام joinedload لتحسين الأداء وتقليل عدد الاستعلامات لقاعدة البيانات
        groups = Group.query.options(
            joinedload(Group.campaign),
            joinedload(Group.transportation),
            joinedload(Group.supervisor),
            joinedload(Group.members)
        ).order_by(Group.name).all()
        
        # تحويل قائمة الكائنات إلى قائمة قواميس باستخدام دالة to_dict
        return jsonify({'groups': [group.to_dict() for group in groups]}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@groups_bp.route('/groups', methods=['POST'])
def create_group():
    """
    [POST] /api/groups
    إنشاء مجموعة جديدة.
    """
    data = request.get_json()
    
    # التحقق من وجود الحقول المطلوبة
    required_fields = ['name', 'campaign_id', 'capacity']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'الحقول المطلوبة هي: name, campaign_id, capacity'}), 400

    try:
        # إنشاء كائن جديد من نموذج Group
        new_group = Group(
            name=data['name'],
            campaign_id=data['campaign_id'],
            capacity=int(data['capacity']),
            transportation_id=data.get('transportation_id'),
            supervisor_id=data.get('supervisor_id'),
            status=data.get('status', 'active')
        )
        
        # تحويل تاريخ المغادرة من نص إلى كائن تاريخ إذا كان موجوداً
        if data.get('departureDate'):
            new_group.departure_date = datetime.fromisoformat(data['departureDate'].split('T')[0]).date()

        db.session.add(new_group)
        db.session.commit()
        
        # إرجاع بيانات المجموعة الجديدة بعد إنشائها بنجاح
        return jsonify(new_group.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@groups_bp.route('/groups/<int:group_id>', methods=['PUT'])
def update_group(group_id):
    """
    [PUT] /api/groups/<id>
    تحديث بيانات مجموعة موجودة.
    """
    group = Group.query.get_or_404(group_id)
    data = request.get_json()

    try:
        # تحديث الحقول بناءً على البيانات المستلمة
        group.name = data.get('name', group.name)
        group.capacity = int(data.get('capacity', group.capacity))
        group.campaign_id = data.get('campaign_id', group.campaign_id)
        group.transportation_id = data.get('transportation_id', group.transportation_id)
        group.supervisor_id = data.get('supervisor_id', group.supervisor_id)
        group.status = data.get('status', group.status)
        
        if data.get('departureDate'):
            group.departure_date = datetime.fromisoformat(data['departureDate'].split('T')[0]).date()
        
        group.updated_at = datetime.utcnow()
        
        db.session.commit()
        return jsonify(group.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@groups_bp.route('/groups/<int:group_id>', methods=['DELETE'])
def delete_group(group_id):
    """
    [DELETE] /api/groups/<id>
    حذف مجموعة.
    """
    group = Group.query.get_or_404(group_id)
    
    try:
        # قبل الحذف، يجب إزالة كل الأعضاء المرتبطين بالمجموعة من الجدول الوسيط
        group.members.clear()
        
        db.session.delete(group)
        db.session.commit()
        
        return jsonify({'message': 'تم حذف المجموعة بنجاح'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# --- 2. نقاط النهاية الخاصة بأعضاء المجموعة (Group Members) ---

@groups_bp.route('/groups/<int:group_id>/members', methods=['GET'])
def get_group_members(group_id):
    """
    [GET] /api/groups/<id>/members
    جلب قائمة الحجاج (الأعضاء) في مجموعة معينة.
    """
    group = Group.query.get_or_404(group_id)
    return jsonify([member.to_dict() for member in group.members]), 200

@groups_bp.route('/groups/<int:group_id>/members', methods=['POST'])
def add_member_to_group(group_id):
    """
    [POST] /api/groups/<id>/members
    إضافة حاج (عضو) إلى مجموعة.
    """
    group = Group.query.get_or_404(group_id)
    data = request.get_json()
    
    if 'customer_id' not in data:
        return jsonify({'error': 'customer_id is required'}), 400
        
    customer = Customer.query.get(data['customer_id'])
    if not customer:
        return jsonify({'error': 'Customer not found'}), 404
        
    # التحقق من سعة المجموعة قبل الإضافة
    if len(group.members) >= group.capacity:
        return jsonify({'error': 'المجموعة مكتملة، لا يمكن إضافة المزيد من الأعضاء'}), 400
        
    # التحقق مما إذا كان العضو موجوداً بالفعل في المجموعة
    if customer in group.members:
        return jsonify({'error': 'هذا العضو موجود بالفعل في المجموعة'}), 409

    try:
        group.members.append(customer)
        db.session.commit()
        return jsonify({'message': 'تمت إضافة العضو بنجاح'}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@groups_bp.route('/groups/<int:group_id>/members/<int:customer_id>', methods=['DELETE'])
def remove_member_from_group(group_id, customer_id):
    """
    [DELETE] /api/groups/<id>/members/<id>
    إزالة حاج (عضو) من مجموعة.
    """
    group = Group.query.get_or_404(group_id)
    customer = Customer.query.get(customer_id)
    
    if not customer:
        return jsonify({'error': 'Customer not found'}), 404
        
    if customer not in group.members:
        return jsonify({'error': 'العضو غير موجود في هذه المجموعة'}), 404

    try:
        group.members.remove(customer)
        db.session.commit()
        return jsonify({'message': 'تمت إزالة العضو بنجاح'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# --- 3. نقاط نهاية إضافية للتكامل مع النظام ---

@groups_bp.route('/groups/stats', methods=['GET'])
def get_groups_stats():
    """
    [GET] /api/groups/stats
    جلب إحصائيات المجموعات للوحة التحكم.
    """
    try:
        total_groups = Group.query.count()
        total_capacity = db.session.query(db.func.sum(Group.capacity)).scalar() or 0
        
        # حساب إجمالي الأعضاء عبر جميع المجموعات
        total_members = db.session.query(db.func.count(group_members.c.customer_id)).scalar() or 0
        
        available_seats = total_capacity - total_members
        
        # حساب المجموعات حسب الحالة
        active_groups = Group.query.filter_by(status='active').count()
        full_groups = Group.query.filter_by(status='full').count()
        departed_groups = Group.query.filter_by(status='departed').count()
        
        return jsonify({
            'totalGroups': total_groups,
            'totalCapacity': total_capacity,
            'totalMembers': total_members,
            'availableSeats': available_seats,
            'activeGroups': active_groups,
            'fullGroups': full_groups,
            'departedGroups': departed_groups
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@groups_bp.route('/campaigns/<int:campaign_id>/groups', methods=['GET'])
def get_groups_by_campaign(campaign_id):
    """
    [GET] /api/campaigns/<id>/groups
    جلب المجموعات التابعة لحملة معينة.
    """
    try:
        groups = Group.query.filter_by(campaign_id=campaign_id).options(
            joinedload(Group.campaign),
            joinedload(Group.transportation),
            joinedload(Group.supervisor),
            joinedload(Group.members)
        ).all()
        
        return jsonify([group.to_dict() for group in groups]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

