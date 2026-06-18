# src/routes/payment_vouchers.py

from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.payment_voucher import PaymentVoucher
from src.models.cash_box import CashBox
from src.models.bank_account import BankAccount
from src.models.currency import Currency
from decimal import Decimal
from datetime import datetime

from src.models.customer import Customer
from src.models.agents import Agent
from src.models.suppliers import Supplier
from src.models.expenses import Expense

from .receipt_vouchers import get_converted_amount_for_account

payment_vouchers_bp = Blueprint('payment_vouchers', __name__)

@payment_vouchers_bp.route('/payment-vouchers', methods=['GET'])
def get_payment_vouchers():
    try:
        vouchers = PaymentVoucher.query.order_by(PaymentVoucher.date.desc()).all()
        return jsonify([v.to_dict() for v in vouchers]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payment_vouchers_bp.route('/payment-vouchers', methods=['POST'])
def create_payment_voucher():
    data = request.get_json()
    
    if not data.get('amount') or not data.get('currency_id') or not data.get('payment_method'):
        return jsonify({'error': 'Missing required fields: amount, currency_id, payment_method'}), 400
    
    beneficiary_type_provided = any(data.get(k) for k in ['beneficiary', 'customer_id', 'agent_id', 'supplier_id', 'expense_id'])
    if not beneficiary_type_provided:
        return jsonify({'error': 'A beneficiary type must be provided'}), 400

    try:
        amount = Decimal(str(data['amount']))
        if amount <= 0:
            return jsonify({'error': 'Amount must be positive'}), 400
        
        beneficiary_name = data.get('beneficiary')
        
        if data.get('customer_id'):
            customer = Customer.query.get(data['customer_id'])
            if customer: beneficiary_name = customer.name
        elif data.get('agent_id'):
            agent = Agent.query.get(data['agent_id'])
            if agent: beneficiary_name = agent.name
        elif data.get('supplier_id'):
            supplier = Supplier.query.get(data['supplier_id'])
            if supplier: beneficiary_name = supplier.name
        elif data.get('expense_id'):
            expense = Expense.query.get(data['expense_id'])
            if expense: beneficiary_name = f"مصروف: {expense.name}"
        
        if not beneficiary_name:
            return jsonify({'error': 'Beneficiary name could not be determined'}), 400

        with db.session.begin_nested():
            account = None
            if data.get('cash_box_id'):
                account = CashBox.query.with_for_update().get(data['cash_box_id'])
                if not account: raise Exception('Cash box not found')
                amount_to_subtract = get_converted_amount_for_account(amount, data['currency_id'], account.currency_code)
                if account.balance < amount_to_subtract:
                    raise Exception('Insufficient balance in cash box')
                account.balance -= amount_to_subtract
            elif data.get('bank_account_id'):
                account = BankAccount.query.with_for_update().get(data['bank_account_id'])
                if not account: raise Exception('Bank account not found')
                amount_to_subtract = get_converted_amount_for_account(amount, data['currency_id'], account.currency_code)
                if account.balance < amount_to_subtract:
                    raise Exception('Insufficient balance in bank account')
                account.balance -= amount_to_subtract
            else:
                raise Exception('A valid payment account (cash box or bank) must be selected')

            # --- [تعديل] تحويل القيم الفارغة إلى None قبل الحفظ ---
            new_voucher = PaymentVoucher(
                payment_number=PaymentVoucher.generate_payment_number(),
                beneficiary=beneficiary_name,
                amount=amount,
                date=datetime.utcnow().date(),
                description=data.get('description'),
                payment_method=data['payment_method'],
                status='paid',
                paid_by="المستخدم الحالي",
                approved_by="المستخدم الحالي",
                currency_id=data['currency_id'],
                cash_box_id=data.get('cash_box_id') or None,
                bank_account_id=data.get('bank_account_id') or None,
                customer_id=data.get('customer_id') or None,
                agent_id=data.get('agent_id') or None,
                supplier_id=data.get('supplier_id') or None,
                expense_id=data.get('expense_id') or None
            )
            db.session.add(new_voucher)
        
        db.session.commit()
        return jsonify(new_voucher.to_dict()), 201

    except Exception as e:
        db.session.rollback()
        # Log the full error for debugging
        print(f"Error creating payment voucher: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@payment_vouchers_bp.route('/payment-vouchers/<int:id>', methods=['PUT'])
def update_payment_voucher(id):
    data = request.get_json()
    try:
        voucher = PaymentVoucher.query.get_or_404(id)
        
        beneficiary_name = data.get('beneficiary', voucher.beneficiary)
        if data.get('customer_id'):
            customer = Customer.query.get(data['customer_id'])
            if customer: beneficiary_name = customer.name
        elif data.get('agent_id'):
            agent = Agent.query.get(data['agent_id'])
            if agent: beneficiary_name = agent.name
        elif data.get('supplier_id'):
            supplier = Supplier.query.get(data['supplier_id'])
            if supplier: beneficiary_name = supplier.name
        elif data.get('expense_id'):
            expense = Expense.query.get(data['expense_id'])
            if expense: beneficiary_name = f"مصروف: {expense.name}"
        
        with db.session.begin_nested():
            old_amount = Decimal(str(voucher.amount))
            if voucher.cash_box_id:
                old_account = CashBox.query.with_for_update().get(voucher.cash_box_id)
                amount_to_restore = get_converted_amount_for_account(old_amount, voucher.currency_id, old_account.currency_code)
                old_account.balance += amount_to_restore
            elif voucher.bank_account_id:
                old_account = BankAccount.query.with_for_update().get(voucher.bank_account_id)
                amount_to_restore = get_converted_amount_for_account(old_amount, voucher.currency_id, old_account.currency_code)
                old_account.balance += amount_to_restore

            new_amount = Decimal(str(data['amount']))
            if data.get('cash_box_id'):
                new_account = CashBox.query.with_for_update().get(data['cash_box_id'])
                amount_to_subtract = get_converted_amount_for_account(new_amount, data['currency_id'], new_account.currency_code)
                if new_account.balance < amount_to_subtract: raise Exception('Insufficient balance')
                new_account.balance -= amount_to_subtract
            elif data.get('bank_account_id'):
                new_account = BankAccount.query.with_for_update().get(data['bank_account_id'])
                amount_to_subtract = get_converted_amount_for_account(new_amount, data['currency_id'], new_account.currency_code)
                if new_account.balance < amount_to_subtract: raise Exception('Insufficient balance')
                new_account.balance -= amount_to_subtract
            
            # --- [تعديل] تحويل القيم الفارغة إلى None عند التحديث ---
            voucher.beneficiary = beneficiary_name
            voucher.amount = new_amount
            voucher.currency_id = data.get('currency_id', voucher.currency_id)
            voucher.payment_method = data.get('payment_method', voucher.payment_method)
            voucher.description = data.get('description', voucher.description)
            voucher.cash_box_id = data.get('cash_box_id') or None
            voucher.bank_account_id = data.get('bank_account_id') or None
            voucher.customer_id = data.get('customer_id') or None
            voucher.agent_id = data.get('agent_id') or None
            voucher.supplier_id = data.get('supplier_id') or None
            voucher.expense_id = data.get('expense_id') or None

        db.session.commit()
        return jsonify(voucher.to_dict()), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# ... (باقي الدوال لم تتغير)
@payment_vouchers_bp.route('/payment-vouchers/<int:id>', methods=['DELETE'])
def delete_payment_voucher(id):
    try:
        voucher = PaymentVoucher.query.get(id)
        if not voucher: return jsonify({'error': 'Voucher not found'}), 404
        with db.session.begin_nested():
            amount_to_restore = Decimal(str(voucher.amount))
            if voucher.cash_box_id:
                account = CashBox.query.with_for_update().get(voucher.cash_box_id)
                converted_amount = get_converted_amount_for_account(amount_to_restore, voucher.currency_id, account.currency_code)
                account.balance += converted_amount
            elif voucher.bank_account_id:
                account = BankAccount.query.with_for_update().get(voucher.bank_account_id)
                converted_amount = get_converted_amount_for_account(amount_to_restore, voucher.currency_id, account.currency_code)
                account.balance += converted_amount
            db.session.delete(voucher)
        db.session.commit()
        return jsonify({'message': 'Payment voucher deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@payment_vouchers_bp.route('/payment-vouchers/<int:id>', methods=['GET'])
def get_payment_voucher(id):
    try:
        voucher = PaymentVoucher.query.get(id)
        if not voucher: return jsonify({'error': 'Voucher not found'}), 404
        return jsonify(voucher.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500