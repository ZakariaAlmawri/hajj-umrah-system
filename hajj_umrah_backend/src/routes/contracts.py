from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.contract import Contract
from src.models.customer import Customer
from src.models.campaign import Campaign
from src.models.package import Package
from sqlalchemy.orm import joinedload
from sqlalchemy.exc import IntegrityError
from datetime import datetime

contracts_bp = Blueprint('contracts', __name__)

def generate_contract_number():
    """Generates a new unique contract number like C-2025-001."""
    today = datetime.utcnow()
    year = today.year
    last_contract = Contract.query.filter(db.extract('year', Contract.contract_date) == year)\
                                  .order_by(Contract.id.desc()).first()
    
    new_sequence = 1
    if last_contract and last_contract.contract_number:
        try:
            last_sequence = int(last_contract.contract_number.split('-')[-1])
            new_sequence = last_sequence + 1
        except (ValueError, IndexError):
            # Fallback if the format is unexpected
            new_sequence = (Contract.query.filter(db.extract('year', Contract.contract_date) == year).count()) + 1

    return f"C-{year}-{str(new_sequence).zfill(3)}"


@contracts_bp.route('/contracts', methods=['GET'])
def get_contracts():
    """Get all contracts with related data eager-loaded."""
    contracts = Contract.query.options(
        # Eager load all necessary relationships to avoid extra queries
        joinedload(Contract.customer),
        joinedload(Contract.campaign),
        joinedload(Contract.package),
        joinedload(Contract.currency) # Eager load the direct currency relationship
    ).order_by(Contract.contract_date.desc()).all()
    
    # --- [تم الإصلاح] استخدام to_dict() لإرسال البيانات الكاملة والمتداخلة ---
    # هذا يحل مشكلة التعديل، ومشكلة عرض البيانات في الجدول والنافذة المنبثقة.
    return jsonify({'contracts': [c.to_dict() for c in contracts]})

@contracts_bp.route('/contracts', methods=['POST'])
def create_contract():
    """Create a new contract and update related campaign/customer."""
    data = request.get_json()
    required = ['customer_id', 'campaign_id', 'package_id']
    if not all(key in data for key in required):
        return jsonify({'error': 'Customer, Campaign, and Package are required'}), 400

    customer = Customer.query.get(data['customer_id'])
    campaign = Campaign.query.get(data['campaign_id'])
    package = Package.query.get(data['package_id'])

    if not all([customer, campaign, package]):
        return jsonify({'error': 'Invalid Customer, Campaign, or Package ID'}), 404

    # Check if there are available seats in the campaign
    if campaign.booked_seats >= campaign.total_seats:
        return jsonify({'error': 'No available seats in this campaign'}), 400

    total_amount = package.total_price
    
    # Handle optional integer fields safely
    duration_days_str = data.get('visa_duration_days')
    duration_days = int(duration_days_str) if duration_days_str else None
    
    new_contract = Contract(
        contract_number=generate_contract_number(),
        total_amount=total_amount,
        remaining_amount=total_amount, # Initially, remaining is the total amount
        paid_amount=0,
        customer_id=customer.id,
        campaign_id=campaign.id,
        package_id=package.id,
        currency_id=package.currency_id,
        visa_issue_date=datetime.fromisoformat(data['visa_issue_date']).date() if data.get('visa_issue_date') else None,
        visa_duration_days=duration_days
    )

    # --- Automatic Updates ---
    # 1. Increment booked seats in the campaign
    campaign.booked_seats += 1
    # 2. Update last contract date for the customer
    customer.last_contract_date = datetime.utcnow().date()
    
    try:
        db.session.add(new_contract)
        db.session.commit()
        return jsonify({'message': 'Contract created successfully', 'contract': new_contract.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
    
@contracts_bp.route('/contracts/<int:contract_id>', methods=['PUT'])
def update_contract(contract_id):
    """Update an existing contract."""
    contract = Contract.query.get_or_404(contract_id)
    data = request.get_json()

    # Update basic fields
    contract.status = data.get('status', contract.status)
    contract.visa_issue_date = datetime.fromisoformat(data.get('visa_issue_date')).date() if data.get('visa_issue_date') else contract.visa_issue_date
    
    # Safely update optional integer field
    if 'visa_duration_days' in data:
        duration_days_str = data.get('visa_duration_days')
        contract.visa_duration_days = int(duration_days_str) if duration_days_str else None

    # Note: Updating customer, campaign, or package might have complex side effects
    # on seat counts and finances, so it's often handled in a more controlled way.
    # For now, we are only allowing status and visa info updates.
    
    try:
        db.session.commit()
        return jsonify({'message': 'Contract updated successfully', 'contract': contract.to_dict()})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
    
@contracts_bp.route('/contracts/<int:contract_id>', methods=['DELETE'])
def delete_contract(contract_id):
    """Delete a contract and decrement campaign's booked seats."""
    contract = Contract.query.get_or_404(contract_id)
    
    # --- Automatic Reverse Update ---
    # Decrement booked seats in the campaign if it exists
    if contract.campaign:
        if contract.campaign.booked_seats > 0:
            contract.campaign.booked_seats -= 1

    db.session.delete(contract)
    db.session.commit()
    return jsonify({'message': 'Contract deleted successfully'})