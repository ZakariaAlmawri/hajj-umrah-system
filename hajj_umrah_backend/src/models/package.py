# src/models/package.py

from .user import db

# Association Table for Many-to-Many relationship between Package and OtherService
package_other_services = db.Table('package_other_services',
    db.Column('package_id', db.Integer, db.ForeignKey('packages.id'), primary_key=True),
    db.Column('other_service_id', db.Integer, db.ForeignKey('other_services.id'), primary_key=True)
)

class Package(db.Model):
    __tablename__ = 'packages'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    type = db.Column(db.String(50), nullable=False)  # 'Hajj' or 'Umrah'
    duration = db.Column(db.Integer, nullable=False)
    # The basis for hotel room pricing (e.g., 2 for double, 3 for triple, 4 for quad)
    room_occupancy_basis = db.Column(db.Integer, nullable=False, default=4)
    
    total_cost = db.Column(db.Numeric(10, 2), nullable=False)
    profit_margin = db.Column(db.Numeric(5, 2), nullable=False)
    total_price = db.Column(db.Numeric(10, 2), nullable=False)
    
    description = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(50), nullable=False, default='active')

    # Foreign Keys (Many-to-One relationships)
    currency_id = db.Column(db.Integer, db.ForeignKey('currencies.id'), nullable=False)
    hotel_id = db.Column(db.Integer, db.ForeignKey('hotels.id'), nullable=True)
    transportation_id = db.Column(db.Integer, db.ForeignKey('transportations.id'), nullable=True)
    catering_id = db.Column(db.Integer, db.ForeignKey('catering.id'), nullable=True)

    # Relationships
    currency = db.relationship('Currency')
    hotel = db.relationship('Hotel')
    transportation = db.relationship('Transportation')
    catering = db.relationship('Catering')
    
    # Many-to-Many relationship
    other_services = db.relationship('OtherService', secondary=package_other_services,
                                     backref=db.backref('packages', lazy='dynamic'))

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'type': self.type,
            'duration': self.duration,
            'room_occupancy_basis': self.room_occupancy_basis,
            'total_cost': float(self.total_cost),
            'profit_margin': float(self.profit_margin),
            'total_price': float(self.total_price),
            'description': self.description,
            'status': self.status,
            'currency': self.currency.to_dict(),
            'hotel': self.hotel.to_dict() if self.hotel else None,
            'transportation': self.transportation.to_dict() if self.transportation else None,
            'catering': self.catering.to_dict() if self.catering else None,
            'other_services': [service.to_dict() for service in self.other_services]
        }