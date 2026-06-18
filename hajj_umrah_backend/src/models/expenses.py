# src/models/expenses.py
from src.models.user import db
from datetime import datetime

class Expense(db.Model):
    __tablename__ = 'expenses'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)  # اسم المصروف
    description = db.Column(db.Text)  # وصف المصروف
    category = db.Column(db.String(100))  # فئة المصروف (مثل: نقل، إقامة، طعام، إدارية)
    is_active = db.Column(db.Boolean, default=True)  # حالة المصروف (نشط/غير نشط)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'category': self.category,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

    def __repr__(self):
        return f'<Expense {self.name}>'

