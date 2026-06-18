from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.cash_box import CashBox
from sqlalchemy.exc import IntegrityError

cash_boxes_bp = Blueprint('cash_boxes', __name__)

@cash_boxes_bp.route('/cash-boxes', methods=['GET'])
def get_cash_boxes():
    boxes = CashBox.query.order_by(CashBox.name).all()
    return jsonify({'cash_boxes': [b.to_dict() for b in boxes]})

@cash_boxes_bp.route('/cash-boxes', methods=['POST'])
def add_cash_box():
    data = request.get_json()
    if not all(k in data for k in ['name', 'currency_code']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    new_box = CashBox(
        name=data['name'],
        currency_code=data['currency_code'],
        location=data.get('location')
    )
    try:
        db.session.add(new_box)
        db.session.commit()
        return jsonify({'message': 'Cash box added', 'cash_box': new_box.to_dict()}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Cash box name already exists'}), 409

@cash_boxes_bp.route('/cash-boxes/<int:box_id>', methods=['PUT'])
def update_cash_box(box_id):
    box = CashBox.query.get_or_404(box_id)
    data = request.get_json()
    box.name = data.get('name', box.name)
    box.currency_code = data.get('currency_code', box.currency_code)
    box.location = data.get('location', box.location)
    box.status = data.get('status', box.status)
    try:
        db.session.commit()
        return jsonify({'message': 'Cash box updated', 'cash_box': box.to_dict()})
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Cash box name already exists'}), 409

@cash_boxes_bp.route('/cash-boxes/<int:box_id>', methods=['DELETE'])
def delete_cash_box(box_id):
    box = CashBox.query.get_or_404(box_id)
    if box.balance != 0:
        return jsonify({'error': 'لا يمكن حذف صندوق رصيده لا يساوي صفر'}), 400
    db.session.delete(box)
    db.session.commit()
    return jsonify({'message': 'Cash box deleted'})