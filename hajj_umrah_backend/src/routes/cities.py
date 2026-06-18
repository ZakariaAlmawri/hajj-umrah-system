# src/routes/cities.py

from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.city import City
from sqlalchemy.exc import IntegrityError

cities_bp = Blueprint('cities', __name__)

@cities_bp.route('/cities', methods=['GET'])
def get_cities():
    cities = City.query.order_by(City.name).all()
    return jsonify({'cities': [c.to_dict() for c in cities]})

@cities_bp.route('/cities', methods=['POST'])
def add_city():
    data = request.get_json()
    if not data or not 'name' in data:
        return jsonify({'error': 'Missing city name'}), 400

    new_city = City(name=data['name'])

    try:
        db.session.add(new_city)
        db.session.commit()
        return jsonify({'message': 'City added successfully', 'city': new_city.to_dict()}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'City with this name already exists'}), 409
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500