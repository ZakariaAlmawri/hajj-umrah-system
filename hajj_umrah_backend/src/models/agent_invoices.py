from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from src.models.user import db

class AgentInvoice(db.Model):
    __tablename__ = 'agent_invoices'
    
    id = db.Column(db.Integer, primary_key=True)
    agent_id = db.Column(db.Integer, db.ForeignKey('agents.id'), nullable=False)
    invoice_number = db.Column(db.String(50), unique=True, nullable=False)
    invoice_date = db.Column(db.Date, nullable=False)
    due_date = db.Column(db.Date)
    description = db.Column(db.Text, nullable=False)
    amount = db.Column(db.Numeric(10,2), nullable=False)
    commission_amount = db.Column(db.Numeric(10,2), default=0.00)
    tax_amount = db.Column(db.Numeric(10,2), default=0.00)
    total_amount = db.Column(db.Numeric(10,2), nullable=False)
    payment_status = db.Column(db.String(20), default='pending')  # pending, paid, overdue, cancelled
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'agent_id': self.agent_id,
            'agent_name': self.agent.name if self.agent else None,
            'invoice_number': self.invoice_number,
            'invoice_date': self.invoice_date.isoformat() if self.invoice_date else None,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'description': self.description,
            'amount': float(self.amount) if self.amount else 0.0,
            'commission_amount': float(self.commission_amount) if self.commission_amount else 0.0,
            'tax_amount': float(self.tax_amount) if self.tax_amount else 0.0,
            'total_amount': float(self.total_amount) if self.total_amount else 0.0,
            'payment_status': self.payment_status,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
    
    def __repr__(self):
        return f'<AgentInvoice {self.invoice_number}>'

