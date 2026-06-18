# src/models/other_service.py

from .user import db

class OtherService(db.Model):
    __tablename__ = 'other_services'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    icon = db.Column(db.String(50), nullable=True) # To store icon name like 'Train', 'Camera'
    status = db.Column(db.String(50), nullable=False, default='active')

    # Foreign Keys
    service_category_id = db.Column(db.Integer, db.ForeignKey('service_categories.id'), nullable=False)
    currency_id = db.Column(db.Integer, db.ForeignKey('currencies.id'), nullable=False)

    # Relationships
    category = db.relationship('ServiceCategory', back_populates='other_services')
    currency = db.relationship('Currency', backref='other_services')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'price': float(self.price),
            'icon': self.icon,
            'status': self.status,
            'category': self.category.to_dict(),
            'currency': self.currency.to_dict()
        }