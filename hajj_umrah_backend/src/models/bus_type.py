# src/models/bus_type.py

from .user import db

class BusType(db.Model):
    __tablename__ = 'bus_types'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)

    # Relationship to transportations
    transportations = db.relationship('Transportation', back_populates='bus_type', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name
        }