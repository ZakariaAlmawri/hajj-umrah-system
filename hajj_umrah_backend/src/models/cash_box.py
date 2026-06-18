from .user import db

class CashBox(db.Model):
    __tablename__ = 'cash_boxes'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    
    # --- [تم التعديل] تغيير النوع إلى Numeric لضمان الدقة المالية ---
    balance = db.Column(db.Numeric(15, 2), nullable=False, default=0.0)
    
    currency_code = db.Column(db.String(3), nullable=False)
    location = db.Column(db.String(200))
    status = db.Column(db.String(20), default='active')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            # --- [تم التعديل] تحويل Decimal إلى float عند إرساله كـ JSON ---
            'balance': float(self.balance),
            'currency_code': self.currency_code,
            'location': self.location,
            'status': self.status
        }