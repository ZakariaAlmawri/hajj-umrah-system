# src/models/hotel.py

from .user import db

class Hotel(db.Model):
    __tablename__ = 'hotels'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    address = db.Column(db.Text, nullable=False)
    description = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(50), nullable=False, default='active')

    # Foreign Keys
    city_id = db.Column(db.Integer, db.ForeignKey('cities.id'), nullable=False)
    rating_id = db.Column(db.Integer, db.ForeignKey('ratings.id'), nullable=False)
    currency_id = db.Column(db.Integer, db.ForeignKey('currencies.id'), nullable=False)

    # Room prices
    single_room_price = db.Column(db.Numeric(10, 2), nullable=True)
    double_room_price = db.Column(db.Numeric(10, 2), nullable=True)
    triple_room_price = db.Column(db.Numeric(10, 2), nullable=True)
    quad_room_price = db.Column(db.Numeric(10, 2), nullable=True)
    
    # Relationships
    city = db.relationship('City', back_populates='hotels')
    rating = db.relationship('Rating', back_populates='hotels')
    currency = db.relationship('Currency', backref='hotels')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'address': self.address,
            'description': self.description,
            'status': self.status,
            'city': self.city.to_dict(),
            'rating': self.rating.to_dict(),
            'currency': self.currency.to_dict(),
            'single_room_price': float(self.single_room_price) if self.single_room_price else 0.0,
            'double_room_price': float(self.double_room_price) if self.double_room_price else 0.0,
            'triple_room_price': float(self.triple_room_price) if self.triple_room_price else 0.0,
            'quad_room_price': float(self.quad_room_price) if self.quad_room_price else 0.0,
        }