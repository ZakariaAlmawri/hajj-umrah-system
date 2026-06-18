from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from src.models.user import db
from datetime import datetime

class VisaHistory(db.Model):
    __tablename__ = 'visa_history'
    
    id = Column(Integer, primary_key=True)
    visa_id = Column(Integer, ForeignKey('visas.id'), nullable=False)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    
    status_from = Column(String(20), nullable=True)
    status_to = Column(String(20), nullable=False)
    change_reason = Column(String(255), nullable=True)
    notes = Column(Text, nullable=True)
    
    changed_at = Column(DateTime, default=datetime.utcnow)
    
    # العلاقات
    user = relationship("User", backref="visa_changes")
    
    def to_dict(self):
        return {
            'id': self.id,
            'visa_id': self.visa_id,
            'user_id': self.user_id,
            'user_name': self.user.username if self.user else None,
            'status_from': self.status_from,
            'status_to': self.status_to,
            'change_reason': self.change_reason,
            'notes': self.notes,
            'changed_at': self.changed_at.isoformat() if self.changed_at else None
        }