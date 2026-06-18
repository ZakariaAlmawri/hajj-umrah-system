from flask import Blueprint, request, jsonify
from src.models.user import db, User
from src.models.role_permission import Role
from src.decorators import permission_required
from werkzeug.security import generate_password_hash
from .trips import Trip, TripStage 
from .trip_plans import TripPlan, PlanStage # <-- Ensure this line is added

user_bp = Blueprint('user_bp', __name__)

# GET: Fetches all users
@user_bp.route('/users', methods=['GET'])
@permission_required('manage_users')
def get_users():
    users = User.query.all()
    return jsonify([user.to_dict() for user in users])

# POST: Creates a new user
@user_bp.route('/users', methods=['POST'])
@permission_required('manage_users')
def create_user():
    data = request.get_json()
    
    # Check if username or email already exist
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Username already exists'}), 400
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 400

    # Create the new user WITHOUT the old user_type field
    new_user = User(
        username=data['username'],
        email=data['email'],
        is_active=data.get('is_active', True)
    )
    new_user.set_password(data['password'])

    # Assign roles to the new user
    if 'role_ids' in data:
        roles = Role.query.filter(Role.id.in_(data['role_ids'])).all()
        new_user.roles = roles

    db.session.add(new_user)
    db.session.commit()
    
    return jsonify(new_user.to_dict()), 201

# PUT: Updates a user
@user_bp.route('/users/<int:user_id>', methods=['PUT'])
@permission_required('manage_users')
def update_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json()
    
    user.username = data.get('username', user.username)
    user.email = data.get('email', user.email)
    user.is_active = data.get('is_active', user.is_active)
    
    # Do NOT update user_type as it does not exist
    # The line below has been removed

    if 'password' in data and data['password']:
        user.set_password(data['password'])

    # Update user roles
    if 'role_ids' in data:
        roles = Role.query.filter(Role.id.in_(data['role_ids'])).all()
        user.roles = roles
        
    db.session.commit()
    return jsonify(user.to_dict())

# DELETE: Deletes a user
@user_bp.route('/users/<int:user_id>', methods=['DELETE'])
@permission_required('manage_users')
def delete_user(user_id):
    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'User deleted successfully'}), 200