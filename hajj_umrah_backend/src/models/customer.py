from .user import db
from datetime import datetime

class Customer(db.Model):
    __tablename__ = 'customers'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    national_id = db.Column(db.String(50), unique=True, nullable=True)
    phone = db.Column(db.String(50), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=True)
    address = db.Column(db.Text, nullable=True)
    date_of_birth = db.Column(db.Date, nullable=True)
    gender = db.Column(db.String(20), nullable=True)
    passport_number = db.Column(db.String(50), unique=True, nullable=True)
    status = db.Column(db.String(50), nullable=False, default='active') # e.g., active, inactive, blocked
    image_url = db.Column(db.String(255), nullable=True)

    # These fields will be updated automatically by other parts of the system later
    total_spent = db.Column(db.Numeric(12, 2), default=0)
    last_contract_date = db.Column(db.Date, nullable=True)

    # Relationship to Contracts (One-to-Many)
    # A customer can have many contracts
    contracts = db.relationship('Contract', back_populates='customer', lazy='dynamic', cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'national_id': self.national_id,
            'phone': self.phone,
            'email': self.email,
            'address': self.address,
            'date_of_birth': self.date_of_birth.isoformat() if self.date_of_birth else None,
            'gender': self.gender,
            'passport_number': self.passport_number,
            'status': self.status,
            'total_spent': float(self.total_spent),
            'last_contract_date': self.last_contract_date.isoformat() if self.last_contract_date else None,
            # Calculated field
            'contracts_count': self.contracts.count(),
            'image_url': self.image_url
        }