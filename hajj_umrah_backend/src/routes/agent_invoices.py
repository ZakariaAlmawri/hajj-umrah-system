from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.agent_invoices import AgentInvoice
from src.models.agents import Agent
from datetime import datetime, date

agent_invoices_bp = Blueprint('agent_invoices', __name__)

@agent_invoices_bp.route('/agent-invoices', methods=['GET'])
def get_agent_invoices():
    """Get all agent invoices"""
    try:
        invoices = AgentInvoice.query.all()
        return jsonify([invoice.to_dict() for invoice in invoices]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@agent_invoices_bp.route('/agent-invoices/<int:invoice_id>', methods=['GET'])
def get_agent_invoice(invoice_id):
    """Get a specific agent invoice"""
    try:
        invoice = AgentInvoice.query.get_or_404(invoice_id)
        return jsonify(invoice.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@agent_invoices_bp.route('/agent-invoices', methods=['POST'])
def create_agent_invoice():
    """Create a new agent invoice"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['agent_id', 'invoice_date', 'description', 'amount']
        for field in required_fields:
            if field not in data or data[field] is None:
                return jsonify({'error': f'Field {field} is required'}), 400
        
        # Validate agent exists
        agent = Agent.query.get(data['agent_id'])
        if not agent:
            return jsonify({'error': 'Agent not found'}), 404
        
        # Validate payment status
        valid_statuses = ['pending', 'paid', 'overdue', 'cancelled']
        payment_status = data.get('payment_status', 'pending')
        if payment_status not in valid_statuses:
            return jsonify({'error': f'Payment status must be one of: {", ".join(valid_statuses)}'}), 400
        
        # Generate invoice number if not provided
        invoice_number = data.get('invoice_number')
        if not invoice_number:
            year = datetime.now().year
            count = AgentInvoice.query.count() + 1
            invoice_number = f'AGT-{year}-{count:03d}'
        
        # Parse dates
        invoice_date = datetime.strptime(data['invoice_date'], '%Y-%m-%d').date()
        due_date = None
        if data.get('due_date'):
            due_date = datetime.strptime(data['due_date'], '%Y-%m-%d').date()
        
        # Calculate amounts
        amount = float(data['amount'])
        tax_amount = float(data.get('tax_amount', 0))
        total_amount = amount + tax_amount
        
        invoice = AgentInvoice(
            agent_id=data['agent_id'],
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

@agent_invoices_bp.route('/agent-invoices/<int:invoice_id>', methods=['PUT'])
def update_agent_invoice(invoice_id):
    """Update an existing agent invoice"""
    try:
        invoice = AgentInvoice.query.get_or_404(invoice_id)
        data = request.get_json()
        
        # Validate agent if provided
        if 'agent_id' in data:
            agent = Agent.query.get(data['agent_id'])
            if not agent:
                return jsonify({'error': 'Agent not found'}), 404
            invoice.agent_id = data['agent_id']
        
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

@agent_invoices_bp.route('/agent-invoices/<int:invoice_id>', methods=['DELETE'])
def delete_agent_invoice(invoice_id):
    """Delete an agent invoice"""
    try:
        invoice = AgentInvoice.query.get_or_404(invoice_id)
        db.session.delete(invoice)
        db.session.commit()
        
        return jsonify({'message': 'Agent invoice deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@agent_invoices_bp.route('/agent-invoices/by-agent/<int:agent_id>', methods=['GET'])
def get_invoices_by_agent(agent_id):
    """Get all invoices for a specific agent"""
    try:
        invoices = AgentInvoice.query.filter_by(agent_id=agent_id).all()
        return jsonify([invoice.to_dict() for invoice in invoices]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@agent_invoices_bp.route('/agent-invoices/by-status/<status>', methods=['GET'])
def get_invoices_by_status(status):
    """Get invoices by payment status"""
    try:
        valid_statuses = ['pending', 'paid', 'overdue', 'cancelled']
        if status not in valid_statuses:
            return jsonify({'error': f'Status must be one of: {", ".join(valid_statuses)}'}), 400
        
        invoices = AgentInvoice.query.filter_by(payment_status=status).all()
        return jsonify([invoice.to_dict() for invoice in invoices]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

