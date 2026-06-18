# src/models/city.py

from .user import db

class City(db.Model):
    __tablename__ = 'cities'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)

    # Relationship to hotels
    hotels = db.relationship('Hotel', back_populates='city', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name
        }