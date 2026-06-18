# src/routes/bus_types.py

from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.bus_type import BusType
from sqlalchemy.exc import IntegrityError

bus_types_bp = Blueprint('bus_types', __name__)

@bus_types_bp.route('/bus-types', methods=['GET'])
def get_bus_types():
    bus_types = BusType.query.order_by(BusType.name).all()
    return jsonify({'bus_types': [bt.to_dict() for bt in bus_types]})

@bus_types_bp.route('/bus-types', methods=['POST'])
def add_bus_type():
    data = request.get_json()
    if not data or 'name' not in data:
        return jsonify({'error': 'Missing bus type name'}), 400

    new_bus_type = BusType(name=data['name'])
    try:
        db.session.add(new_bus_type)
        db.session.commit()
        return jsonify({'message': 'Bus type added successfully', 'bus_type': new_bus_type.to_dict()}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Bus type with this name already exists'}), 409