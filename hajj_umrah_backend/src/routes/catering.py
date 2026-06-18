# src/routes/catering.py

from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.catering import Catering
from sqlalchemy.orm import joinedload

catering_bp = Blueprint('catering', __name__)

@catering_bp.route('/catering', methods=['GET'])
def get_caterings():
    services = Catering.query.options(
        joinedload(Catering.catering_type),
        joinedload(Catering.currency)
    ).order_by(Catering.name).all()
    return jsonify({'catering_services': [s.to_dict() for s in services]})

@catering_bp.route('/catering', methods=['POST'])
def create_catering():
    data = request.get_json()
    required = ['name', 'catering_type_id', 'price_per_day', 'currency_id']
    if not all(field in data for field in required):
        return jsonify({'error': 'Missing required fields'}), 400

    new_catering = Catering(
        name=data['name'],
        catering_type_id=int(data['catering_type_id']),
        price_per_day=float(data['price_per_day']),
        currency_id=int(data['currency_id']),
        meals_per_day=int(data.get('meals_per_day', 0)),
        description=data.get('description')
    )
    db.session.add(new_catering)
    db.session.commit()
    return jsonify({'message': 'Catering service created', 'catering': new_catering.to_dict()}), 201

@catering_bp.route('/catering/<int:catering_id>', methods=['PUT'])
def update_catering(catering_id):
    catering = Catering.query.get_or_404(catering_id)
    data = request.get_json()

    catering.name = data.get('name', catering.name)
    catering.catering_type_id = int(data.get('catering_type_id', catering.catering_type_id))
    catering.price_per_day = float(data.get('price_per_day', catering.price_per_day))
    catering.currency_id = int(data.get('currency_id', catering.currency_id))
    catering.meals_per_day = int(data.get('meals_per_day', catering.meals_per_day))
    catering.description = data.get('description', catering.description)
    catering.status = data.get('status', catering.status)
    
    db.session.commit()
    return jsonify({'message': 'Catering service updated', 'catering': catering.to_dict()})

@catering_bp.route('/catering/<int:catering_id>', methods=['DELETE'])
def delete_catering(catering_id):
    catering = Catering.query.get_or_404(catering_id)
    db.session.delete(catering)
    db.session.commit()
    return jsonify({'message': 'Catering service deleted'})