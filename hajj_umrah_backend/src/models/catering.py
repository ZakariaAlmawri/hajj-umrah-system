# src/models/catering.py

from .user import db

class Catering(db.Model):
    __tablename__ = 'catering'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    price_per_day = db.Column(db.Numeric(10, 2), nullable=False)
    meals_per_day = db.Column(db.Integer, nullable=False, default=0)
    status = db.Column(db.String(50), nullable=False, default='active')

    # Foreign Keys
    catering_type_id = db.Column(db.Integer, db.ForeignKey('catering_types.id'), nullable=False)
    currency_id = db.Column(db.Integer, db.ForeignKey('currencies.id'), nullable=False)

    # Relationships
    catering_type = db.relationship('CateringType', back_populates='caterings')
    currency = db.relationship('Currency', backref='caterings')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'price_per_day': float(self.price_per_day),
            'meals_per_day': self.meals_per_day,
            'status': self.status,
            'catering_type': self.catering_type.to_dict(),
            'currency': self.currency.to_dict()
        }