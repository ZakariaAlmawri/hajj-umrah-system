from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.bank_account import BankAccount
from sqlalchemy.exc import IntegrityError

banks_bp = Blueprint('banks', __name__)

@banks_bp.route('/banks', methods=['GET'])
def get_banks():
    banks = BankAccount.query.order_by(BankAccount.name).all()
    return jsonify({'banks': [b.to_dict() for b in banks]})

@banks_bp.route('/banks', methods=['POST'])
def add_bank():
    data = request.get_json()
    if not all(k in data for k in ['name', 'account_number', 'account_name', 'currency_code']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    new_bank = BankAccount(
        name=data['name'],
        account_number=data['account_number'],
        account_name=data['account_name'],
        currency_code=data['currency_code']
    )
    try:
        db.session.add(new_bank)
        db.session.commit()
        return jsonify({'message': 'Bank account added', 'bank': new_bank.to_dict()}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Account number already exists'}), 409

@banks_bp.route('/banks/<int:bank_id>', methods=['PUT'])
def update_bank(bank_id):
    bank = BankAccount.query.get_or_404(bank_id)
    data = request.get_json()
    bank.name = data.get('name', bank.name)
    bank.account_number = data.get('account_number', bank.account_number)
    bank.account_name = data.get('account_name', bank.account_name)
    bank.currency_code = data.get('currency_code', bank.currency_code)
    bank.status = data.get('status', bank.status)
    try:
        db.session.commit()
        return jsonify({'message': 'Bank account updated', 'bank': bank.to_dict()})
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Account number already exists'}), 409

@banks_bp.route('/banks/<int:bank_id>', methods=['DELETE'])
def delete_bank(bank_id):
    bank = BankAccount.query.get_or_404(bank_id)
    if bank.balance != 0:
        return jsonify({'error': 'لا يمكن حذف حساب رصيده لا يساوي صفر'}), 400
    db.session.delete(bank)
    db.session.commit()
    return jsonify({'message': 'Bank account deleted'})