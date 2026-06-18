# src/routes/other_services.py

from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.other_service import OtherService
from sqlalchemy.orm import joinedload

other_services_bp = Blueprint('other_services', __name__)

@other_services_bp.route('/other-services', methods=['GET'])
def get_other_services():
    services = OtherService.query.options(
        joinedload(OtherService.category),
        joinedload(OtherService.currency)
    ).order_by(OtherService.name).all()
    return jsonify({'other_services': [s.to_dict() for s in services]})

@other_services_bp.route('/other-services', methods=['POST'])
def create_other_service():
    data = request.get_json()
    required = ['name', 'service_category_id', 'price', 'currency_id']
    if not all(field in data for field in required):
        return jsonify({'error': 'Missing required fields'}), 400

    new_service = OtherService(
        name=data['name'],
        service_category_id=int(data['service_category_id']),
        price=float(data['price']),
        currency_id=int(data['currency_id']),
        description=data.get('description'),
        icon=data.get('icon')
    )
    db.session.add(new_service)
    db.session.commit()
    return jsonify({'message': 'Service created', 'other_service': new_service.to_dict()}), 201

@other_services_bp.route('/other-services/<int:service_id>', methods=['PUT'])
def update_other_service(service_id):
    service = OtherService.query.get_or_404(service_id)
    data = request.get_json()
    
    service.name = data.get('name', service.name)
    service.service_category_id = int(data.get('service_category_id', service.service_category_id))
    service.price = float(data.get('price', service.price))
    service.currency_id = int(data.get('currency_id', service.currency_id))
    service.description = data.get('description', service.description)
    service.icon = data.get('icon', service.icon)
    service.status = data.get('status', service.status)
    
    db.session.commit()
    return jsonify({'message': 'Service updated', 'other_service': service.to_dict()})

@other_services_bp.route('/other-services/<int:service_id>', methods=['DELETE'])
def delete_other_service(service_id):
    service = OtherService.query.get_or_404(service_id)
    db.session.delete(service)
    db.session.commit()
    return jsonify({'message': 'Service deleted successfully'})