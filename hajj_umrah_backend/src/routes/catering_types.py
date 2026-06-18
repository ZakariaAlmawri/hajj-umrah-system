# src/routes/catering_types.py

from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.catering_type import CateringType
from sqlalchemy.exc import IntegrityError

catering_types_bp = Blueprint('catering_types', __name__)

@catering_types_bp.route('/catering-types', methods=['GET'])
def get_catering_types():
    types = CateringType.query.order_by(CateringType.name).all()
    return jsonify({'catering_types': [t.to_dict() for t in types]})

@catering_types_bp.route('/catering-types', methods=['POST'])
def add_catering_type():
    data = request.get_json()
    if not data or 'name' not in data:
        return jsonify({'error': 'Missing catering type name'}), 400

    new_type = CateringType(name=data['name'])
    try:
        db.session.add(new_type)
        db.session.commit()
        return jsonify({'message': 'Catering type added', 'catering_type': new_type.to_dict()}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Catering type with this name already exists'}), 409