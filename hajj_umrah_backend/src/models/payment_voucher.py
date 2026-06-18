# src/models/payment_voucher.py

from .user import db
from datetime import datetime
from decimal import Decimal

# --- [تعديل] استيراد المودلز الجديدة التي سنقوم بالربط معها ---
from .customer import Customer
from .agents import Agent
from .suppliers import Supplier

class PaymentVoucher(db.Model):
    __tablename__ = 'payment_vouchers'

    id = db.Column(db.Integer, primary_key=True)
    payment_number = db.Column(db.String(50), unique=True, nullable=False)
    beneficiary = db.Column(db.String(200), nullable=True, comment="اسم المستفيد إذا كان النوع آخر")
    amount = db.Column(db.Numeric(15, 2), nullable=False, comment="المبلغ المدفوع")
    date = db.Column(db.Date, nullable=False, default=datetime.utcnow)
    description = db.Column(db.Text, nullable=True)
    payment_method = db.Column(db.String(50), nullable=False)
    status = db.Column(db.String(20), nullable=False, default='paid', comment="الحالة: paid, cancelled")
    paid_by = db.Column(db.String(100), nullable=True, comment="اسم الدافع")
    approved_by = db.Column(db.String(100), nullable=True, comment="اسم المعتمد")

    # Foreign Keys
    currency_id = db.Column(db.Integer, db.ForeignKey('currencies.id'), nullable=False)
    expense_id = db.Column(db.Integer, db.ForeignKey('expenses.id'), nullable=True)
    cash_box_id = db.Column(db.Integer, db.ForeignKey('cash_boxes.id'), nullable=True)
    bank_account_id = db.Column(db.Integer, db.ForeignKey('bank_accounts.id'), nullable=True)
    
    # --- [تعديل] إضافة Foreign Keys الجديدة للمستفيدين ---
    customer_id = db.Column(db.Integer, db.ForeignKey('customers.id'), nullable=True)
    agent_id = db.Column(db.Integer, db.ForeignKey('agents.id'), nullable=True)
    supplier_id = db.Column(db.Integer, db.ForeignKey('suppliers.id'), nullable=True)
    
    # Relationships
    currency = db.relationship('Currency')
    expense = db.relationship('Expense')
    cash_box = db.relationship('CashBox')
    bank_account = db.relationship('BankAccount')
    
    # --- [تعديل] إضافة Relationships الجديدة للمستفيدين ---
    customer = db.relationship('Customer')
    agent = db.relationship('Agent')
    supplier = db.relationship('Supplier')

    def to_dict(self):
        # --- [تعديل] منطق ديناميكي لتحديد اسم المستفيد ---
        beneficiary_name = self.beneficiary # القيمة الافتراضية إذا كان النوع "آخر"
        if self.customer:
            beneficiary_name = self.customer.name
        elif self.agent:
            beneficiary_name = self.agent.name
        elif self.supplier:
            beneficiary_name = self.supplier.name
        elif self.expense:
            beneficiary_name = f"مصروف: {self.expense.name}"

        return {
            'id': self.id,
            'payment_number': self.payment_number,
            'beneficiary': beneficiary_name, # استخدام الاسم الديناميكي
            'amount': float(self.amount),
            'date': self.date.isoformat(),
            'description': self.description,
            'payment_method': self.payment_method,
            'status': self.status,
            'paid_by': self.paid_by,
            'approved_by': self.approved_by,
            'currency': self.currency.code if self.currency else None,
            'expense_name': self.expense.name if self.expense else None,
            'account': self.cash_box.name if self.cash_box else (self.bank_account.name if self.bank_account else None),
            'currency_id': self.currency_id,
            'cash_box_id': self.cash_box_id,
            'bank_account_id': self.bank_account_id,
            
            # --- [تعديل] إضافة الـ IDs الجديدة لتسهيل التعديل في الواجهة الأمامية ---
            'expense_id': self.expense_id,
            'customer_id': self.customer_id,
            'agent_id': self.agent_id,
            'supplier_id': self.supplier_id,
        }

    @staticmethod
    def generate_payment_number():
        # ... (لا يوجد تغيير في هذه الدالة)
        last_payment = PaymentVoucher.query.order_by(PaymentVoucher.id.desc()).first()
        year = datetime.utcnow().year
        new_number = 1
        if last_payment and last_payment.payment_number and '-' in last_payment.payment_number:
            try:
                last_number = int(last_payment.payment_number.split('-')[-1])
                new_number = last_number + 1
            except (ValueError, IndexError):
                new_number = (PaymentVoucher.query.count() or 0) + 1
        return f"P-{year}-{str(new_number).zfill(4)}"