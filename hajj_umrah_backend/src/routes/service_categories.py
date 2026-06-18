# src/routes/service_categories.py

from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.service_category import ServiceCategory
from sqlalchemy.exc import IntegrityError

service_categories_bp = Blueprint('service_categories', __name__)

@service_categories_bp.route('/service-categories', methods=['GET'])
def get_service_categories():
    categories = ServiceCategory.query.order_by(ServiceCategory.name).all()
    return jsonify({'service_categories': [c.to_dict() for c in categories]})

@service_categories_bp.route('/service-categories', methods=['POST'])
def add_service_category():
    data = request.get_json()
    if not data or 'name' not in data:
        return jsonify({'error': 'Missing category name'}), 400

    new_category = ServiceCategory(name=data['name'])
    try:
        db.session.add(new_category)
        db.session.commit()
        return jsonify({'message': 'Category added', 'service_category': new_category.to_dict()}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Category with this name already exists'}), 409