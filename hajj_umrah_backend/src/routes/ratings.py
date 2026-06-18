# src/routes/ratings.py

from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.rating import Rating
from sqlalchemy.exc import IntegrityError

ratings_bp = Blueprint('ratings', __name__)

@ratings_bp.route('/ratings', methods=['GET'])
def get_ratings():
    ratings = Rating.query.order_by(Rating.value).all()
    return jsonify({'ratings': [r.to_dict() for r in ratings]})

@ratings_bp.route('/ratings', methods=['POST'])
def add_rating():
    data = request.get_json()
    if not data or not 'value' in data:
        return jsonify({'error': 'Missing rating value'}), 400

    new_rating = Rating(value=str(data['value']))

    try:
        db.session.add(new_rating)
        db.session.commit()
        return jsonify({'message': 'Rating added successfully', 'rating': new_rating.to_dict()}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Rating with this value already exists'}), 409
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500