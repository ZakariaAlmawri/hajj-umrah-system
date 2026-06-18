from flask import Blueprint, jsonify, request
from src.models.user import db
from src.models.role_permission import Role, Permission
from src.decorators import permission_required

roles_bp = Blueprint('roles_bp', __name__)

# --- Routes for Roles ---

@roles_bp.route('/roles', methods=['GET'])
@permission_required('manage_roles')
def get_roles():
    """Get all roles."""
    roles = Role.query.order_by(Role.name).all()
    return jsonify([role.to_dict() for role in roles])

@roles_bp.route('/roles', methods=['POST'])
@permission_required('manage_roles')
def create_role():
    """Create a new role."""
    data = request.get_json()
    if not data or not data.get('name'):
        return jsonify({'error': 'Role name is required'}), 400
    
    if Role.query.filter_by(name=data['name']).first():
        return jsonify({'error': 'Role name already exists'}), 400

    new_role = Role(name=data['name'], description=data.get('description', ''))
    db.session.add(new_role)
    db.session.commit()
    return jsonify(new_role.to_dict()), 201

@roles_bp.route('/roles/<int:role_id>', methods=['PUT'])
@permission_required('manage_roles')
def update_role(role_id):
    """Update a role's name and description."""
    role = Role.query.get_or_404(role_id)
    data = request.get_json()
    
    role.name = data.get('name', role.name)
    role.description = data.get('description', role.description)
    db.session.commit()
    return jsonify(role.to_dict())

@roles_bp.route('/roles/<int:role_id>', methods=['DELETE'])
@permission_required('manage_roles')
def delete_role(role_id):
    """Delete a role."""
    role = Role.query.get_or_404(role_id)
    db.session.delete(role)
    db.session.commit()
    return jsonify({'message': 'Role deleted successfully'})

# --- Routes for Permissions ---

@roles_bp.route('/permissions', methods=['GET'])
@permission_required('manage_roles')
def get_permissions():
    """Get all available permissions."""
    permissions = Permission.query.order_by(Permission.name).all()
    return jsonify([p.to_dict() for p in permissions])

@roles_bp.route('/roles/<int:role_id>/permissions', methods=['GET'])
@permission_required('manage_roles')
def get_role_permissions(role_id):
    """Get permissions for a specific role."""
    role = Role.query.get_or_404(role_id)
    return jsonify([p.to_dict() for p in role.permissions])

@roles_bp.route('/roles/<int:role_id>/permissions', methods=['PUT'])
@permission_required('manage_roles')
def update_role_permissions(role_id):
    """Update permissions for a specific role."""
    role = Role.query.get_or_404(role_id)
    data = request.get_json()
    permission_ids = data.get('permission_ids', [])
    
    role.permissions = Permission.query.filter(Permission.id.in_(permission_ids)).all()
    db.session.commit()
    return jsonify({'message': 'Permissions updated successfully'})