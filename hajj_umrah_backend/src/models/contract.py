from .user import db
from datetime import datetime

class Contract(db.Model):
    __tablename__ = 'contracts'

    id = db.Column(db.Integer, primary_key=True)
    contract_number = db.Column(db.String(50), unique=True, nullable=False)
    
    total_amount = db.Column(db.Numeric(12, 2), nullable=False)
    paid_amount = db.Column(db.Numeric(12, 2), nullable=False, default=0)
    remaining_amount = db.Column(db.Numeric(12, 2), nullable=False)

    contract_date = db.Column(db.Date, nullable=False, default=datetime.utcnow)
    status = db.Column(db.String(50), nullable=False, default='active') # active, completed, cancelled

    # --- Fields for Visa Tracking ---
    visa_issue_date = db.Column(db.Date, nullable=True)
    visa_duration_days = db.Column(db.Integer, nullable=True)

    # --- Foreign Keys to link with other tables ---
    customer_id = db.Column(db.Integer, db.ForeignKey('customers.id'), nullable=False)
    campaign_id = db.Column(db.Integer, db.ForeignKey('campaigns.id'), nullable=False)
    package_id = db.Column(db.Integer, db.ForeignKey('packages.id'), nullable=False)
    currency_id = db.Column(db.Integer, db.ForeignKey('currencies.id'), nullable=False)

    # --- Relationships ---
    customer = db.relationship('Customer', back_populates='contracts')
    campaign = db.relationship('Campaign')
    package = db.relationship('Package')
    currency = db.relationship('Currency')

    # --- [تم التعديل] دالة to_dict مكتملة الآن ---
    def to_dict(self):
        """Converts the contract object to a dictionary."""
        return {
            'id': self.id,
            'contract_number': self.contract_number,
            'total_amount': float(self.total_amount),
            'paid_amount': float(self.paid_amount),
            'remaining_amount': float(self.remaining_amount),
            'contract_date': self.contract_date.isoformat(),
            'status': self.status,
            'visa_issue_date': self.visa_issue_date.isoformat() if self.visa_issue_date else None,
            'visa_duration_days': self.visa_duration_days,
            'customer_id': self.customer_id, 
            # Include related object data
            'customer': self.customer.to_dict() if self.customer else None,
            'campaign': self.campaign.to_dict() if self.campaign else None,
            'package': self.package.to_dict() if self.package else None,
            'currency': self.currency.to_dict() if self.currency else None,
        }