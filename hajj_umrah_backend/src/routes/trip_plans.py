# src/routes/trip_plans.py

from flask import Blueprint, jsonify, request
from ..models.trip_plan import TripPlan, PlanStage, db
from ..models.user import db
from datetime import time

plans_bp = Blueprint('plans_bp', __name__)

# --- Routes for Trip Plans (The Templates) ---

@plans_bp.route('/trip-plans', methods=['GET'])
def get_trip_plans():
    """Get a list of all trip plan templates."""
    plans = TripPlan.query.order_by(TripPlan.name).all()
    return jsonify([plan.to_dict() for plan in plans])

@plans_bp.route('/trip-plans', methods=['POST'])
def create_trip_plan():
    """Create a new trip plan template."""
    data = request.get_json()
    if not data or 'name' not in data:
        return jsonify({'error': 'Plan name is required'}), 400

    new_plan = TripPlan(name=data['name'], type=data.get('type'))
    db.session.add(new_plan)
    db.session.commit()
    return jsonify(new_plan.to_dict()), 201

@plans_bp.route('/trip-plans/<int:plan_id>', methods=['GET'])
def get_trip_plan_details(plan_id):
    """Get a single trip plan and all its template stages."""
    plan = TripPlan.query.get_or_404(plan_id)
    plan_data = plan.to_dict()
    plan_data['stages'] = [stage.to_dict() for stage in plan.plan_stages]
    return jsonify(plan_data)
    
@plans_bp.route('/trip-plans/<int:plan_id>', methods=['PUT'])
def update_trip_plan(plan_id):
    """Update a trip plan's name or type."""
    plan = TripPlan.query.get_or_404(plan_id)
    data = request.get_json()
    plan.name = data.get('name', plan.name)
    plan.type = data.get('type', plan.type)
    db.session.commit()
    return jsonify(plan.to_dict())

@plans_bp.route('/trip-plans/<int:plan_id>', methods=['DELETE'])
def delete_trip_plan(plan_id):
    """Delete a trip plan and all its associated stages."""
    plan = TripPlan.query.get_or_404(plan_id)
    db.session.delete(plan)
    db.session.commit()
    return jsonify({'message': 'Trip plan deleted successfully'})

# --- Routes for Template Stages (PlanStage) ---

@plans_bp.route('/trip-plans/<int:plan_id>/stages', methods=['POST'])
def add_stage_to_plan(plan_id):
    """Add a new template stage to a specific trip plan."""
    plan = TripPlan.query.get_or_404(plan_id)
    data = request.get_json()
    
    if not all(k in data for k in ['name', 'day_offset', 'default_time']):
        return jsonify({'error': 'Missing required fields for the stage'}), 400

    new_stage = PlanStage(
        name=data['name'],
        description=data.get('description'),
        day_offset=int(data['day_offset']),
        default_time=time.fromisoformat(data['default_time']),
        plan=plan
    )
    db.session.add(new_stage)
    db.session.commit()
    return jsonify(new_stage.to_dict()), 201

@plans_bp.route('/plan-stages/<int:stage_id>', methods=['PUT'])
def update_plan_stage(stage_id):
    """Update a single template stage."""
    stage = PlanStage.query.get_or_404(stage_id)
    data = request.get_json()
    stage.name = data.get('name', stage.name)
    stage.description = data.get('description', stage.description)
    stage.day_offset = int(data.get('day_offset', stage.day_offset))
    if 'default_time' in data:
        stage.default_time = time.fromisoformat(data['default_time'])
    db.session.commit()
    return jsonify(stage.to_dict())

@plans_bp.route('/plan-stages/<int:stage_id>', methods=['DELETE'])
def delete_plan_stage(stage_id):
    """Delete a single template stage."""
    stage = PlanStage.query.get_or_404(stage_id)
    db.session.delete(stage)
    db.session.commit()
    return jsonify({'message': 'Plan stage deleted successfully'})