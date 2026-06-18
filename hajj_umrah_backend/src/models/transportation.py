# src/models/transportation.py

from .user import db

class Transportation(db.Model):
    __tablename__ = 'transportations'

    id = db.Column(db.Integer, primary_key=True)
    company_name = db.Column(db.String(200), nullable=False)
    capacity = db.Column(db.Integer, nullable=False)
    price_per_person = db.Column(db.Numeric(10, 2), nullable=False)
    route = db.Column(db.String(255), nullable=True)
    features = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(50), nullable=False, default='active')

    # Foreign Keys
    bus_type_id = db.Column(db.Integer, db.ForeignKey('bus_types.id'), nullable=False)
    currency_id = db.Column(db.Integer, db.ForeignKey('currencies.id'), nullable=False)

    # Relationships
    bus_type = db.relationship('BusType', back_populates='transportations')
    currency = db.relationship('Currency', backref='transportations')

    def to_dict(self):
        return {
            'id': self.id,
            'company_name': self.company_name,
            'capacity': self.capacity,
            'price_per_person': float(self.price_per_person),
            'route': self.route,
            'features': self.features,
            'status': self.status,
            'bus_type': self.bus_type.to_dict(),
            'currency': self.currency.to_dict()
        }