from flask import Blueprint, request, jsonify, session
from src.models.user import db, User
from src.models.agents import Agent
from datetime import datetime

agents_bp = Blueprint('agents', __name__)

def require_auth():
    """Check if user is authenticated"""
    user_id = session.get('user_id')
    if not user_id:
        return None
    return User.query.get(user_id)

@agents_bp.route('/agents', methods=['GET'])
def get_agents():
    """Get all agents"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        agents = Agent.query.all()
        return jsonify([agent.to_dict() for agent in agents]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@agents_bp.route('/agents/<int:agent_id>', methods=['GET'])
def get_agent(agent_id):
    """Get a specific agent"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        agent = Agent.query.get_or_404(agent_id)
        return jsonify(agent.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@agents_bp.route('/agents', methods=['POST'])
def create_agent():
    """Create a new agent"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'phone', 'type']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'Field {field} is required'}), 400
        
        # Validate agent type
        valid_types = ['internal', 'external']
        if data['type'] not in valid_types:
            return jsonify({'error': f'Agent type must be one of: {", ".join(valid_types)}'}), 400
        
        agent = Agent(
            name=data['name'],
            email=data.get('email'),
            phone=data['phone'],
            address=data.get('address'),
            type=data['type'],
            commission_rate=float(data.get('commission_rate', 0)),
            notes=data.get('notes'),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(agent)
        db.session.commit()
        
        return jsonify(agent.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@agents_bp.route('/agents/<int:agent_id>', methods=['PUT'])
def update_agent(agent_id):
    """Update an existing agent"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        agent = Agent.query.get_or_404(agent_id)
        data = request.get_json()
        
        # Update fields
        if 'name' in data:
            agent.name = data['name']
        if 'email' in data:
            agent.email = data['email']
        if 'phone' in data:
            agent.phone = data['phone']
        if 'address' in data:
            agent.address = data['address']
        if 'type' in data:
            valid_types = ['internal', 'external']
            if data['type'] not in valid_types:
                return jsonify({'error': f'Agent type must be one of: {", ".join(valid_types)}'}), 400
            agent.type = data['type']
        if 'commission_rate' in data:
            agent.commission_rate = float(data['commission_rate'])
        if 'notes' in data:
            agent.notes = data['notes']
        if 'is_active' in data:
            agent.is_active = data['is_active']
        
        agent.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify(agent.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@agents_bp.route('/agents/<int:agent_id>', methods=['DELETE'])
def delete_agent(agent_id):
    """Delete an agent"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        # Only admin can delete agents
        if current_user.user_type != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        
        agent = Agent.query.get_or_404(agent_id)
        db.session.delete(agent)
        db.session.commit()
        
        return jsonify({'message': 'Agent deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@agents_bp.route('/agents/by-type/<agent_type>', methods=['GET'])
def get_agents_by_type(agent_type):
    """Get agents by type"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        valid_types = ['internal', 'external']
        if agent_type not in valid_types:
            return jsonify({'error': f'Agent type must be one of: {", ".join(valid_types)}'}), 400
        
        agents = Agent.query.filter_by(type=agent_type).all()
        return jsonify([agent.to_dict() for agent in agents]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@agents_bp.route('/agents/active', methods=['GET'])
def get_active_agents():
    """Get only active agents"""
    try:
        current_user = require_auth()
        if not current_user:
            return jsonify({'error': 'Authentication required'}), 401
        
        agents = Agent.query.filter_by(is_active=True).all()
        return jsonify([agent.to_dict() for agent in agents]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

