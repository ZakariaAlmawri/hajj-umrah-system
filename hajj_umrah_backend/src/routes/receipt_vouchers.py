from flask import Blueprint, jsonify, request
from src.models.user import db
from src.models.receipt_voucher import ReceiptVoucher
from src.models.customer import Customer
from src.models.contract import Contract
from src.models.campaign import Campaign
from src.models.cash_box import CashBox
from src.models.bank_account import BankAccount
from src.models.currency import Currency # [تمت الإضافة] استيراد موديل العملة
from decimal import Decimal
from datetime import datetime

receipt_vouchers_bp = Blueprint('receipt_vouchers_bp', __name__)

# [منطق جديد] دالة مساعدة لتحويل العملات لضمان عدم تكرار الكود
def get_converted_amount_for_account(amount_in_payment_currency, payment_currency_id, account_currency_code):
    """
    تحويل مبلغ من عملة الدفع إلى عملة الحساب.
    """
    if not amount_in_payment_currency or not payment_currency_id or not account_currency_code:
        return Decimal('0.0')

    payment_currency = Currency.query.get(payment_currency_id)
    account_currency = Currency.query.filter_by(code=account_currency_code).first()

    if not payment_currency or not account_currency:
        raise Exception("Currency information not found.")

    # إذا كانت العملتان متطابقتين، لا حاجة للتحويل
    if payment_currency.code == account_currency.code:
        return Decimal(str(amount_in_payment_currency))

    # التحويل عبر العملة الأساسية لضمان الدقة
    # 1. حول مبلغ الدفع إلى العملة الأساسية
    amount_in_base_currency = Decimal(str(amount_in_payment_currency)) * Decimal(str(payment_currency.exchange_rate))
    
    # 2. حول من العملة الأساسية إلى عملة الحساب
    if account_currency.exchange_rate == 0:
        raise Exception(f"Exchange rate for {account_currency.code} cannot be zero.")
    
    amount_in_account_currency = amount_in_base_currency / Decimal(str(account_currency.exchange_rate))
    
    return amount_in_account_currency


@receipt_vouchers_bp.route('/receipt-vouchers', methods=['GET'])
def get_receipt_vouchers():
    """جلب جميع سندات القبض"""
    try:
        receipts = ReceiptVoucher.query.order_by(ReceiptVoucher.date.desc()).all()
        return jsonify([receipt.to_dict() for receipt in receipts]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@receipt_vouchers_bp.route('/receipt-vouchers/<int:id>', methods=['GET'])
def get_receipt_voucher(id):
    """جلب سند قبض واحد بالتفصيل"""
    try:
        receipt = ReceiptVoucher.query.get(id)
        if not receipt:
            return jsonify({'error': 'Receipt voucher not found'}), 404
        return jsonify(receipt.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@receipt_vouchers_bp.route('/receipt-vouchers', methods=['POST'])
def create_receipt_voucher():
    """إنشاء سند قبض جديد مع التحديثات التلقائية"""
    data = request.get_json()
    
    required_fields = ['amount', 'date', 'payment_method', 'customer_id', 'currency_id']
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400

    try:
        amount = Decimal(str(data['amount']))
        if amount <= 0:
            return jsonify({'error': 'Amount must be positive'}), 400
        
        equivalent_amount = Decimal(str(data.get('equivalent_amount', amount)))

        with db.session.begin_nested():
            # [تم التعديل] منطق تحديث رصيد الحسابات
            if data['payment_method'] == 'نقداً' and data.get('cash_box_id'):
                account = CashBox.query.get(data['cash_box_id'])
                if not account: raise Exception('Cash box not found')
                amount_to_add = get_converted_amount_for_account(amount, data['currency_id'], account.currency_code)
                account.balance += amount_to_add
            elif data['payment_method'] in ['تحويل بنكي', 'شيك', 'بطاقة ائتمان'] and data.get('bank_account_id'):
                account = BankAccount.query.get(data['bank_account_id'])
                if not account: raise Exception('Bank account not found')
                amount_to_add = get_converted_amount_for_account(amount, data['currency_id'], account.currency_code)
                account.balance += amount_to_add
            else:
                raise Exception('Valid payment account not provided')

            if data.get('contract_id'):
                contract = Contract.query.with_for_update().get(data['contract_id'])
                if not contract: raise Exception('Contract not found')

                customer = Customer.query.with_for_update().get(data['customer_id'])
                if not customer: raise Exception('Customer not found')
                
                is_first_payment = contract.paid_amount == 0
                contract.paid_amount += equivalent_amount
                contract.remaining_amount = contract.total_amount - contract.paid_amount

                if is_first_payment:
                    campaign = Campaign.query.with_for_update().get(contract.campaign_id)
                    if campaign: campaign.booked_seats += 1
                
                customer.total_spent += equivalent_amount
                customer.last_contract_date = datetime.strptime(data['date'], '%Y-%m-%d').date()

            new_receipt = ReceiptVoucher(
                receipt_number=ReceiptVoucher.generate_receipt_number(),
                amount=amount,
                date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
                description=data.get('description'),
                payment_method=data['payment_method'],
                received_by=data.get('received_by', 'System'),
                status='confirmed',
                customer_id=data['customer_id'],
                contract_id=data.get('contract_id') or None,
                currency_id=data['currency_id'],
                expense_id=data.get('expense_id') or None,
                cash_box_id=data.get('cash_box_id') or None,
                bank_account_id=data.get('bank_account_id') or None,
                exchange_rate_at_payment=data.get('exchange_rate_at_payment'),
                equivalent_amount=equivalent_amount
            )
            db.session.add(new_receipt)
        
        db.session.commit()
        response_data = new_receipt.to_dict()
        if data.get('contract_id'):
            response_data['contract'] = Contract.query.get(data['contract_id']).to_dict()
        return jsonify(response_data), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Transaction failed: {str(e)}'}), 500

@receipt_vouchers_bp.route('/receipt-vouchers/<int:id>', methods=['PUT'])
def update_receipt_voucher(id):
    data = request.get_json()
    
    try:
        receipt_to_update = ReceiptVoucher.query.get(id)
        if not receipt_to_update:
            return jsonify({'error': 'Receipt voucher not found'}), 404

        old_amount = Decimal(str(receipt_to_update.amount))
        new_amount = Decimal(str(data.get('amount', old_amount)))
        old_equivalent = Decimal(str(receipt_to_update.equivalent_amount or old_amount))
        new_equivalent = Decimal(str(data.get('equivalent_amount', new_amount)))
        
        with db.session.begin_nested():
            # --- 1. عكس العملية القديمة ---
            # [تم التعديل] عكس رصيد الحساب القديم بالمبلغ المحول الصحيح
            if receipt_to_update.cash_box_id:
                old_account = CashBox.query.get(receipt_to_update.cash_box_id)
                amount_to_reverse = get_converted_amount_for_account(old_amount, receipt_to_update.currency_id, old_account.currency_code)
                old_account.balance -= amount_to_reverse
            elif receipt_to_update.bank_account_id:
                old_account = BankAccount.query.get(receipt_to_update.bank_account_id)
                amount_to_reverse = get_converted_amount_for_account(old_amount, receipt_to_update.currency_id, old_account.currency_code)
                old_account.balance -= amount_to_reverse

            if receipt_to_update.contract_id:
                contract = Contract.query.get(receipt_to_update.contract_id)
                contract.paid_amount -= old_equivalent
                contract.remaining_amount += old_equivalent
                customer = Customer.query.get(receipt_to_update.customer_id)
                customer.total_spent -= old_equivalent

            # --- 2. تطبيق العملية الجديدة ---
            # [تم التعديل] تطبيق رصيد الحساب الجديد بالمبلغ المحول الصحيح
            if data.get('cash_box_id'):
                new_account = CashBox.query.get(data['cash_box_id'])
                amount_to_add = get_converted_amount_for_account(new_amount, data['currency_id'], new_account.currency_code)
                new_account.balance += amount_to_add
            elif data.get('bank_account_id'):
                new_account = BankAccount.query.get(data['bank_account_id'])
                amount_to_add = get_converted_amount_for_account(new_amount, data['currency_id'], new_account.currency_code)
                new_account.balance += amount_to_add
            
            if data.get('contract_id'):
                contract = Contract.query.get(data['contract_id'])
                contract.paid_amount += new_equivalent
                contract.remaining_amount -= new_equivalent
                customer = Customer.query.get(data['customer_id'])
                customer.total_spent += new_equivalent
            
            # --- 3. تحديث بيانات السند نفسه ---
            receipt_to_update.amount = new_amount
            receipt_to_update.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
            receipt_to_update.description = data.get('description')
            receipt_to_update.payment_method = data.get('payment_method')
            receipt_to_update.customer_id = data.get('customer_id')
            receipt_to_update.contract_id = data.get('contract_id') or None
            receipt_to_update.currency_id = data.get('currency_id')
            receipt_to_update.cash_box_id = data.get('cash_box_id') or None
            receipt_to_update.bank_account_id = data.get('bank_account_id') or None
            receipt_to_update.exchange_rate_at_payment = data.get('exchange_rate_at_payment')
            receipt_to_update.equivalent_amount = new_equivalent
            
        db.session.commit()
        return jsonify(receipt_to_update.to_dict()), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Update failed: {str(e)}'}), 500


@receipt_vouchers_bp.route('/receipt-vouchers/<int:id>', methods=['DELETE'])
def delete_receipt_voucher(id):
    try:
        receipt_to_delete = ReceiptVoucher.query.get(id)
        if not receipt_to_delete:
            return jsonify({'error': 'Receipt voucher not found'}), 404

        with db.session.begin_nested():
            amount_to_reverse = Decimal(str(receipt_to_delete.amount))
            equivalent_amount_to_reverse = Decimal(str(receipt_to_delete.equivalent_amount or amount_to_reverse))
            
            # [تم التعديل] عكس رصيد الحساب بالمبلغ المحول الصحيح
            if receipt_to_delete.cash_box_id:
                account = CashBox.query.get(receipt_to_delete.cash_box_id)
                converted_amount_to_reverse = get_converted_amount_for_account(amount_to_reverse, receipt_to_delete.currency_id, account.currency_code)
                account.balance -= converted_amount_to_reverse
            elif receipt_to_delete.bank_account_id:
                account = BankAccount.query.get(receipt_to_delete.bank_account_id)
                converted_amount_to_reverse = get_converted_amount_for_account(amount_to_reverse, receipt_to_delete.currency_id, account.currency_code)
                account.balance -= converted_amount_to_reverse

            if receipt_to_delete.contract_id:
                contract = Contract.query.get(receipt_to_delete.contract_id)
                contract.paid_amount -= equivalent_amount_to_reverse
                contract.remaining_amount += equivalent_amount_to_reverse
                customer = Customer.query.get(receipt_to_delete.customer_id)
                customer.total_spent -= equivalent_amount_to_reverse
                payment_count_for_contract = ReceiptVoucher.query.filter_by(contract_id=contract.id).count()
                if payment_count_for_contract == 1:
                    campaign = Campaign.query.get(contract.campaign_id)
                    if campaign.booked_seats > 0:
                        campaign.booked_seats -= 1
            
            db.session.delete(receipt_to_delete)

        db.session.commit()
        return jsonify({'message': 'Receipt voucher deleted successfully'}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Delete failed: {str(e)}'}), 500