# src/routes/trips.py

from flask import Blueprint, jsonify, request
from ..models.trip import Trip, TripStage, db, StageStatus
from datetime import date, time
from ..models.group import Group
from ..models.trip_plan import TripPlan # <-- Import TripPlan
from datetime import timedelta # <-- Import timedelta

# إنشاء Blueprint جديد لتنظيم المسارات المتعلقة بالرحلات
trips_bp = Blueprint('trips_bp', __name__)

# --- المسارات الخاصة بالرحلات (Trips) ---

# مسار لإنشاء رحلة جديدة
@trips_bp.route('/trips', methods=['POST'])
def create_trip():
    data = request.get_json()
    plan_id = data.get('plan_id') # <-- Get the selected plan ID
    start_date = date.fromisoformat(data['start_date'])

    new_trip = Trip(
        name=data['name'],
        start_date=start_date,
        end_date=date.fromisoformat(data['end_date'])
    )
    db.session.add(new_trip)

    # --- AUTOMATION LOGIC ---
    if plan_id:
        plan = TripPlan.query.get(plan_id)
        if plan:
            # Loop through the template stages and create real stages for the new trip
            for plan_stage in plan.plan_stages:
                stage_date = start_date + timedelta(days=plan_stage.day_offset)
                new_stage = TripStage(
                    name=plan_stage.name,
                    description=plan_stage.description,
                    date=stage_date,
                    time=plan_stage.default_time,
                    status=StageStatus.PENDING,
                    trip=new_trip # Automatically link to the new trip
                )
                db.session.add(new_stage)
    
    db.session.commit()
    return jsonify(new_trip.to_dict()), 201
# مسار لجلب كل الرحلات
@trips_bp.route('/trips', methods=['GET'])
def get_trips():
    trips = Trip.query.order_by(Trip.start_date.desc()).all()
    return jsonify([trip.to_dict() for trip in trips])

# --- المسارات الخاصة بمراحل الرحلة (Trip Stages) ---

# مسار لجلب جميع مراحل رحلة معينة
@trips_bp.route('/trips/<int:trip_id>/stages', methods=['GET'])
def get_trip_stages(trip_id):
    trip = Trip.query.get_or_404(trip_id)
    # ترتيب المراحل حسب التاريخ والوقت لضمان عرضها بشكل منطقي
    stages = sorted(trip.stages, key=lambda s: (s.date, s.time))
    return jsonify([stage.to_dict() for stage in stages])

# مسار لإنشاء مرحلة جديدة لرحلة معينة
@trips_bp.route('/trips/<int:trip_id>/stages', methods=['POST'])
def create_trip_stage(trip_id):
    data = request.get_json()
    trip = Trip.query.get_or_404(trip_id)

    new_stage = TripStage(
        name=data['name'],
        description=data.get('description'),
        date=date.fromisoformat(data['date']),
        time=time.fromisoformat(data['time']),
        status=StageStatus(data.get('status', 'pending')),
        trip=trip  # الربط التلقائي مع الرحلة
    )
    db.session.add(new_stage)
    db.session.commit()
    return jsonify(new_stage.to_dict()), 201

# مسار لتحديث مرحلة (مثلاً، تغيير حالتها من "معلقة" إلى "جارية")
@trips_bp.route('/stages/<int:stage_id>', methods=['PUT'])
def update_stage(stage_id):
    stage = TripStage.query.get_or_404(stage_id)
    data = request.get_json()

    # تحديث الحقول إذا كانت موجودة في الطلب
    if 'name' in data:
        stage.name = data['name']
    if 'description' in data:
        stage.description = data['description']
    if 'date' in data:
        stage.date = date.fromisoformat(data['date'])
    if 'time' in data:
        stage.time = time.fromisoformat(data['time'])
    if 'status' in data:
        stage.status = StageStatus(data['status'])

    db.session.commit()
    return jsonify(stage.to_dict())

# مسار لحذف مرحلة
@trips_bp.route('/stages/<int:stage_id>', methods=['DELETE'])
def delete_stage(stage_id):
    stage = TripStage.query.get_or_404(stage_id)
    db.session.delete(stage)
    db.session.commit()
    return jsonify({'message': 'Stage deleted successfully'}), 200



# 2. Get all groups assigned to a specific trip
@trips_bp.route('/trips/<int:trip_id>/groups', methods=['GET'])
def get_trip_groups(trip_id):
    trip = Trip.query.get_or_404(trip_id)
    return jsonify([group.to_dict() for group in trip.groups])

# 3. Add a group to a trip
@trips_bp.route('/trips/<int:trip_id>/groups', methods=['POST'])
def add_group_to_trip(trip_id):
    trip = Trip.query.get_or_404(trip_id)
    data = request.get_json()
    group_id = data.get('group_id')
    
    if not group_id:
        return jsonify({'error': 'Group ID is required'}), 400
        
    group = Group.query.get_or_404(group_id)
    
    if group in trip.groups:
        return jsonify({'message': 'Group already assigned to this trip'}), 200

    trip.groups.append(group)
    db.session.commit()
    return jsonify(group.to_dict()), 201

# 4. Remove a group from a trip
@trips_bp.route('/trips/<int:trip_id>/groups/<int:group_id>', methods=['DELETE'])
def remove_group_from_trip(trip_id, group_id):
    trip = Trip.query.get_or_404(trip_id)
    group = Group.query.get_or_404(group_id)

    if group not in trip.groups:
        return jsonify({'error': 'Group not found in this trip'}), 404

    trip.groups.remove(group)
    db.session.commit()
    return jsonify({'message': 'Group removed successfully'}), 200
