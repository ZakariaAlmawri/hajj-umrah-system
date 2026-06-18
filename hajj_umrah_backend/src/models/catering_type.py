# src/models/catering_type.py

from .user import db

class CateringType(db.Model):
    __tablename__ = 'catering_types'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)

    # Relationship to catering services
    caterings = db.relationship('Catering', back_populates='catering_type', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name
        }