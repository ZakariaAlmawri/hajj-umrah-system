from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.purchase_invoices import PurchaseInvoice
from src.models.suppliers import Supplier
from datetime import datetime, date

purchase_invoices_bp = Blueprint('purchase_invoices', __name__)

@purchase_invoices_bp.route('/purchase-invoices', methods=['GET'])
def get_purchase_invoices():
    """Get all purchase invoices"""
    try:
        invoices = PurchaseInvoice.query.all()
        return jsonify([invoice.to_dict() for invoice in invoices]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@purchase_invoices_bp.route('/purchase-invoices/<int:invoice_id>', methods=['GET'])
def get_purchase_invoice(invoice_id):
    """Get a specific purchase invoice"""
    try:
        invoice = PurchaseInvoice.query.get_or_404(invoice_id)
        return jsonify(invoice.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@purchase_invoices_bp.route('/purchase-invoices', methods=['POST'])
def create_purchase_invoice():
    """Create a new purchase invoice"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['supplier_id', 'invoice_date', 'description', 'amount']
        for field in required_fields:
            if field not in data or data[field] is None:
                return jsonify({'error': f'Field {field} is required'}), 400
        
        # Validate supplier exists
        supplier = Supplier.query.get(data['supplier_id'])
        if not supplier:
            return jsonify({'error': 'Supplier not found'}), 404
        
        # Validate payment status
        valid_statuses = ['pending', 'paid', 'overdue', 'cancelled']
        payment_status = data.get('payment_status', 'pending')
        if payment_status not in valid_statuses:
            return jsonify({'error': f'Payment status must be one of: {", ".join(valid_statuses)}'}), 400
        
        # Generate invoice number if not provided
        invoice_number = data.get('invoice_number')
        if not invoice_number:
            year = datetime.now().year
            count = PurchaseInvoice.query.count() + 1
            invoice_number = f'PUR-{year}-{count:03d}'
        
        # Parse dates
        invoice_date = datetime.strptime(data['invoice_date'], '%Y-%m-%d').date()
        due_date = None
        if data.get('due_date'):
            due_date = datetime.strptime(data['due_date'], '%Y-%m-%d').date()
        
        # Calculate amounts
        amount = float(data['amount'])
        tax_amount = float(data.get('tax_amount', 0))
        total_amount = amount + tax_amount
        
        invoice = PurchaseInvoice(
            supplier_id=data['supplier_id'],
            invoice_number=invoice_number,
            invoice_date=invoice_date,
            due_date=due_date,
            description=data['description'],
            amount=amount,
            tax_amount=tax_amount,
            total_amount=total_amount,
            payment_status=payment_status,
            notes=data.get('notes')
        )
        
        db.session.add(invoice)
        db.session.commit()
        
        return jsonify(invoice.to_dict()), 201
    except ValueError as e:
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@purchase_invoices_bp.route('/purchase-invoices/<int:invoice_id>', methods=['PUT'])
def update_purchase_invoice(invoice_id):
    """Update an existing purchase invoice"""
    try:
        invoice = PurchaseInvoice.query.get_or_404(invoice_id)
        data = request.get_json()
        
        # Validate supplier if provided
        if 'supplier_id' in data:
            supplier = Supplier.query.get(data['supplier_id'])
            if not supplier:
                return jsonify({'error': 'Supplier not found'}), 404
            invoice.supplier_id = data['supplier_id']
        
        # Validate payment status if provided
        if 'payment_status' in data:
            valid_statuses = ['pending', 'paid', 'overdue', 'cancelled']
            if data['payment_status'] not in valid_statuses:
                return jsonify({'error': f'Payment status must be one of: {", ".join(valid_statuses)}'}), 400
            invoice.payment_status = data['payment_status']
        
        # Update fields
        if 'invoice_number' in data:
            invoice.invoice_number = data['invoice_number']
        if 'invoice_date' in data:
            invoice.invoice_date = datetime.strptime(data['invoice_date'], '%Y-%m-%d').date()
        if 'due_date' in data:
            if data['due_date']:
                invoice.due_date = datetime.strptime(data['due_date'], '%Y-%m-%d').date()
            else:
                invoice.due_date = None
        if 'description' in data:
            invoice.description = data['description']
        if 'amount' in data:
            invoice.amount = float(data['amount'])
        if 'tax_amount' in data:
            invoice.tax_amount = float(data['tax_amount'])
        if 'notes' in data:
            invoice.notes = data['notes']
        
        # Recalculate total amount
        invoice.total_amount = float(invoice.amount) + float(invoice.tax_amount)
        invoice.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify(invoice.to_dict()), 200
    except ValueError as e:
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@purchase_invoices_bp.route('/purchase-invoices/<int:invoice_id>', methods=['DELETE'])
def delete_purchase_invoice(invoice_id):
    """Delete a purchase invoice"""
    try:
        invoice = PurchaseInvoice.query.get_or_404(invoice_id)
        db.session.delete(invoice)
        db.session.commit()
        
        return jsonify({'message': 'Purchase invoice deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@purchase_invoices_bp.route('/purchase-invoices/by-supplier/<int:supplier_id>', methods=['GET'])
def get_invoices_by_supplier(supplier_id):
    """Get all invoices for a specific supplier"""
    try:
        invoices = PurchaseInvoice.query.filter_by(supplier_id=supplier_id).all()
        return jsonify([invoice.to_dict() for invoice in invoices]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@purchase_invoices_bp.route('/purchase-invoices/by-status/<status>', methods=['GET'])
def get_invoices_by_status(status):
    """Get invoices by payment status"""
    try:
        valid_statuses = ['pending', 'paid', 'overdue', 'cancelled']
        if status not in valid_statuses:
            return jsonify({'error': f'Status must be one of: {", ".join(valid_statuses)}'}), 400
        
        invoices = PurchaseInvoice.query.filter_by(payment_status=status).all()
        return jsonify([invoice.to_dict() for invoice in invoices]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

