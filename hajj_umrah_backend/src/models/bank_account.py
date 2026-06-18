from .user import db

class BankAccount(db.Model):
    __tablename__ = 'bank_accounts'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    account_number = db.Column(db.String(50), unique=True, nullable=False)
    account_name = db.Column(db.String(100), nullable=False)
    
    # --- [تم التعديل] تغيير النوع إلى Numeric لضمان الدقة المالية ---
    balance = db.Column(db.Numeric(15, 2), nullable=False, default=0.0)
    
    currency_code = db.Column(db.String(3), nullable=False)
    status = db.Column(db.String(20), default='active')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'account_number': self.account_number,
            'account_name': self.account_name,
            # --- [تم التعديل] تحويل Decimal إلى float عند إرساله كـ JSON ---
            'balance': float(self.balance),
            'currency_code': self.currency_code,
            'status': self.status
        }