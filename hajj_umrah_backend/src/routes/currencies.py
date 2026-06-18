from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.currency import Currency
from sqlalchemy.exc import IntegrityError

currencies_bp = Blueprint('currencies', __name__)

@currencies_bp.route('/currencies', methods=['GET'])
def get_currencies():
    """Get all currencies, with the default one first."""
    currencies = Currency.query.order_by(Currency.is_default.desc(), Currency.name).all()
    return jsonify({'currencies': [c.to_dict() for c in currencies]})

@currencies_bp.route('/currencies', methods=['POST'])
def add_currency():
    """Add a new currency."""
    data = request.get_json()
    if not all(k in data for k in ['code', 'name', 'symbol', 'exchange_rate']):
        return jsonify({'error': 'Missing required fields'}), 400

    # If this is the very first currency, make it the default with a rate of 1.
    is_first_currency = Currency.query.count() == 0
    is_default = is_first_currency
    exchange_rate = 1.0 if is_first_currency else float(data['exchange_rate'])

    new_currency = Currency(
        code=data['code'].upper(),
        name=data['name'],
        symbol=data['symbol'],
        exchange_rate=exchange_rate,
        is_default=is_default
    )

    try:
        db.session.add(new_currency)
        db.session.commit()
        return jsonify({'message': 'Currency added successfully', 'currency': new_currency.to_dict()}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Currency with this code or name already exists'}), 409
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@currencies_bp.route('/currencies/<int:currency_id>', methods=['PUT'])
def update_currency(currency_id):
    """Update an existing currency."""
    currency = Currency.query.get_or_404(currency_id)
    data = request.get_json()

    # Prevent changing the exchange rate of the default currency from 1.0
    if currency.is_default and 'exchange_rate' in data and float(data['exchange_rate']) != 1.0:
        return jsonify({'error': 'The exchange rate for the default currency must be 1.'}), 400

    currency.code = data.get('code', currency.code).upper()
    currency.name = data.get('name', currency.name)
    currency.symbol = data.get('symbol', currency.symbol)
    currency.exchange_rate = float(data.get('exchange_rate', currency.exchange_rate))
    
    try:
        db.session.commit()
        return jsonify({'message': 'Currency updated successfully', 'currency': currency.to_dict()})
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Another currency with this code or name already exists'}), 409
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@currencies_bp.route('/currencies/<int:currency_id>', methods=['DELETE'])
def delete_currency(currency_id):
    """Delete a currency."""
    currency = Currency.query.get_or_404(currency_id)
    if currency.is_default:
        return jsonify({'error': 'Cannot delete the default currency.'}), 400
    
    db.session.delete(currency)
    db.session.commit()
    return jsonify({'message': 'Currency deleted successfully'})

@currencies_bp.route('/currencies/<int:currency_id>/set-default', methods=['POST'])
def set_default_currency(currency_id):
    """Set a currency as the default and recalculate all exchange rates."""
    new_default = Currency.query.get_or_404(currency_id)
    current_default = Currency.query.filter_by(is_default=True).first()

    if new_default.id == current_default.id:
        return jsonify({'message': 'This currency is already the default.'})

    base_rate = new_default.exchange_rate
    
    # Recalculate all rates relative to the new default currency
    all_currencies = Currency.query.all()
    for currency in all_currencies:
        currency.exchange_rate = currency.exchange_rate / base_rate
        currency.is_default = (currency.id == new_default.id)

    db.session.commit()
    
    updated_currencies = Currency.query.order_by(Currency.is_default.desc(), Currency.name).all()
    return jsonify({
        'message': 'Default currency updated. Exchange rates recalculated.',
        'currencies': [c.to_dict() for c in updated_currencies]
    })