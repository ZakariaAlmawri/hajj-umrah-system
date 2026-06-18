# src/routes/transportations.py

from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.transportation import Transportation
from sqlalchemy.orm import joinedload

transportations_bp = Blueprint('transportations', __name__)

@transportations_bp.route('/transportations', methods=['GET'])
def get_transportations():
    transportations = Transportation.query.options(
        joinedload(Transportation.bus_type),
        joinedload(Transportation.currency)
    ).order_by(Transportation.company_name).all()
    return jsonify({'transportations': [t.to_dict() for t in transportations]})

@transportations_bp.route('/transportations', methods=['POST'])
def create_transportation():
    data = request.get_json()
    required = ['company_name', 'bus_type_id', 'capacity', 'price_per_person', 'currency_id']
    if not all(field in data for field in required):
        return jsonify({'error': 'Missing required fields'}), 400

    new_transportation = Transportation(
        company_name=data['company_name'],
        bus_type_id=int(data['bus_type_id']),
        capacity=int(data['capacity']),
        price_per_person=float(data['price_per_person']),
        currency_id=int(data['currency_id']),
        route=data.get('route'),
        features=data.get('features')
    )
    db.session.add(new_transportation)
    db.session.commit()
    return jsonify({'message': 'Transportation created successfully', 'transportation': new_transportation.to_dict()}), 201

@transportations_bp.route('/transportations/<int:trans_id>', methods=['PUT'])
def update_transportation(trans_id):
    transportation = Transportation.query.get_or_404(trans_id)
    data = request.get_json()

    transportation.company_name = data.get('company_name', transportation.company_name)
    transportation.bus_type_id = int(data.get('bus_type_id', transportation.bus_type_id))
    transportation.capacity = int(data.get('capacity', transportation.capacity))
    transportation.price_per_person = float(data.get('price_per_person', transportation.price_per_person))
    transportation.currency_id = int(data.get('currency_id', transportation.currency_id))
    transportation.route = data.get('route', transportation.route)
    transportation.features = data.get('features', transportation.features)
    transportation.status = data.get('status', transportation.status)
    
    db.session.commit()
    return jsonify({'message': 'Transportation updated successfully', 'transportation': transportation.to_dict()})

@transportations_bp.route('/transportations/<int:trans_id>', methods=['DELETE'])
def delete_transportation(trans_id):
    transportation = Transportation.query.get_or_404(trans_id)
    db.session.delete(transportation)
    db.session.commit()
    return jsonify({'message': 'Transportation deleted successfully'})