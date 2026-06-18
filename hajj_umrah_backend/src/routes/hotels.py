# src/routes/hotels.py

from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.hotel import Hotel
from sqlalchemy.orm import joinedload

hotels_bp = Blueprint('hotels', __name__)

def get_price(value):
    """Helper to convert empty strings to None for numeric fields."""
    return float(value) if value else None

@hotels_bp.route('/hotels', methods=['GET'])
def get_hotels():
    hotels = Hotel.query.options(
        joinedload(Hotel.city),
        joinedload(Hotel.rating),
        joinedload(Hotel.currency)
    ).order_by(Hotel.name).all()
    return jsonify({'hotels': [h.to_dict() for h in hotels]})

@hotels_bp.route('/hotels', methods=['POST'])
def create_hotel():
    data = request.get_json()
    
    required_fields = ['name', 'address', 'city_id', 'rating_id', 'currency_id']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400

    new_hotel = Hotel(
        name=data['name'],
        address=data['address'],
        city_id=int(data['city_id']),
        rating_id=int(data['rating_id']),
        currency_id=int(data['currency_id']),
        description=data.get('description'),
        single_room_price=get_price(data.get('single_room_price')),
        double_room_price=get_price(data.get('double_room_price')),
        triple_room_price=get_price(data.get('triple_room_price')),
        quad_room_price=get_price(data.get('quad_room_price')),
    )
    db.session.add(new_hotel)
    db.session.commit()
    return jsonify({'message': 'Hotel created successfully', 'hotel': new_hotel.to_dict()}), 201

@hotels_bp.route('/hotels/<int:hotel_id>', methods=['PUT'])
def update_hotel(hotel_id):
    hotel = Hotel.query.get_or_404(hotel_id)
    data = request.get_json()

    hotel.name = data.get('name', hotel.name)
    hotel.address = data.get('address', hotel.address)
    hotel.city_id = int(data.get('city_id', hotel.city_id))
    hotel.rating_id = int(data.get('rating_id', hotel.rating_id))
    hotel.currency_id = int(data.get('currency_id', hotel.currency_id))
    hotel.description = data.get('description', hotel.description)
    hotel.single_room_price = get_price(data.get('single_room_price', hotel.single_room_price))
    hotel.double_room_price = get_price(data.get('double_room_price', hotel.double_room_price))
    hotel.triple_room_price = get_price(data.get('triple_room_price', hotel.triple_room_price))
    hotel.quad_room_price = get_price(data.get('quad_room_price', hotel.quad_room_price))
    hotel.status = data.get('status', hotel.status)
    
    db.session.commit()
    return jsonify({'message': 'Hotel updated successfully', 'hotel': hotel.to_dict()})

@hotels_bp.route('/hotels/<int:hotel_id>', methods=['DELETE'])
def delete_hotel(hotel_id):
    hotel = Hotel.query.get_or_404(hotel_id)
    db.session.delete(hotel)
    db.session.commit()
    return jsonify({'message': 'Hotel deleted successfully'})