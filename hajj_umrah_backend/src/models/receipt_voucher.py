from .user import db
from datetime import datetime
from sqlalchemy.orm import joinedload
from decimal import Decimal

class ReceiptVoucher(db.Model):
    """
    يمثل جدول سندات القبض في قاعدة البيانات.
    """
    __tablename__ = 'receipt_vouchers'

    id = db.Column(db.Integer, primary_key=True)
    receipt_number = db.Column(db.String(50), unique=True, nullable=False, comment="رقم السند الفريد")
    amount = db.Column(db.Numeric(12, 2), nullable=False, comment="المبلغ المستلم")
    
    # --- [حقل جديد] المبلغ المعادل بعملة العقد ---
    equivalent_amount = db.Column(db.Numeric(12, 2), nullable=True, comment="المبلغ المعادل بعملة العقد")

    date = db.Column(db.Date, nullable=False, default=datetime.utcnow)
    description = db.Column(db.Text, nullable=True, comment="بيان السند")
    payment_method = db.Column(db.String(50), nullable=False, comment="طريقة الدفع: cash, bank_transfer, cheque")
    received_by = db.Column(db.String(100), nullable=True, comment="اسم المستلم")
    status = db.Column(db.String(20), nullable=False, default='confirmed', comment="حالة السند: confirmed, cancelled")
    
    # سعر الصرف وقت الدفع بالنسبة للعملة الافتراضية
    exchange_rate_at_payment = db.Column(db.Float, nullable=True)

    # --- Foreign Keys ---
    customer_id = db.Column(db.Integer, db.ForeignKey('customers.id'), nullable=False)
    contract_id = db.Column(db.Integer, db.ForeignKey('contracts.id'), nullable=True) # قد يكون السند غير مرتبط بعقد مباشر
    currency_id = db.Column(db.Integer, db.ForeignKey('currencies.id'), nullable=False)
    expense_id = db.Column(db.Integer, db.ForeignKey('expenses.id'), nullable=True) # لربط السند بمصروف (في حالة الاسترداد)
    
    # Foreign keys for payment accounts
    cash_box_id = db.Column(db.Integer, db.ForeignKey('cash_boxes.id'), nullable=True)
    bank_account_id = db.Column(db.Integer, db.ForeignKey('bank_accounts.id'), nullable=True)

    # --- Relationships ---
    customer = db.relationship('Customer', backref='receipt_vouchers')
    contract = db.relationship('Contract', backref='receipt_vouchers')
    currency = db.relationship('Currency')
    expense = db.relationship('Expense')
    cash_box = db.relationship('CashBox')
    bank_account = db.relationship('BankAccount')

    def to_dict(self):
        """
        يقوم بتحويل بيانات الكائن إلى قاموس (dictionary) ليسهل تحويله إلى JSON.
        """
        return {
            'id': self.id,
            'receipt_number': self.receipt_number,
            'amount': float(self.amount) if self.amount is not None else 0.0,
            # --- [تمت الإضافة] إرجاع الحقل الجديد ---
            'equivalent_amount': float(self.equivalent_amount) if self.equivalent_amount is not None else 0.0,
            'date': self.date.isoformat(),
            'description': self.description,
            'payment_method': self.payment_method,
            'received_by': self.received_by,
            'status': self.status,
            'exchange_rate_at_payment': self.exchange_rate_at_payment,
            'customer': self.customer.name if self.customer else None,
            'contract_number': self.contract.contract_number if self.contract else None,
            'currency_code': self.currency.code if self.currency else None,
            'expense_name': self.expense.name if self.expense else None,
            'account': self.cash_box.name if self.cash_box else (self.bank_account.name if self.bank_account else None),
            # IDs for frontend logic
            'customer_id': self.customer_id,
            'contract_id': self.contract_id,
            'currency_id': self.currency_id,
            'expense_id': self.expense_id,
            'cash_box_id': self.cash_box_id,
            'bank_account_id': self.bank_account_id,
        }

    @staticmethod
    def generate_receipt_number():
        """
        يولد رقم سند فريداً بناءً على آخر رقم موجود.
        """
        last_receipt = ReceiptVoucher.query.order_by(ReceiptVoucher.id.desc()).first()
        year = datetime.utcnow().year
        if last_receipt and last_receipt.receipt_number and '-' in last_receipt.receipt_number:
            try:
                last_number = int(last_receipt.receipt_number.split('-')[-1])
                new_number = last_number + 1
            except ValueError:
                new_number = (ReceiptVoucher.query.count() or 0) + 1
        else:
            new_number = 1
        return f"R-{year}-{str(new_number).zfill(4)}"