# src/models/rating.py

from .user import db

class Rating(db.Model):
    __tablename__ = 'ratings'

    id = db.Column(db.Integer, primary_key=True)
    # Using String to be flexible, e.g., '5 Stars' or '3 Stars'
    value = db.Column(db.String(50), unique=True, nullable=False)

    # Relationship to hotels
    hotels = db.relationship('Hotel', back_populates='rating', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'value': self.value
        }