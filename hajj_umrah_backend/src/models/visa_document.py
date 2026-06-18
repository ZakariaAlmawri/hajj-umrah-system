from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, BigInteger
from sqlalchemy.orm import relationship
from src.models.user import db
from datetime import datetime

class VisaDocument(db.Model):
    __tablename__ = 'visa_documents'
    
    id = Column(Integer, primary_key=True)
    visa_id = Column(Integer, ForeignKey('visas.id'), nullable=False)
    
    document_type = Column(String(50), nullable=False)  # passport_copy, photo, medical_certificate, etc.
    file_path = Column(String(255), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_size = Column(BigInteger, nullable=False)
    
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String(20), default='pending')  # pending, approved, rejected
    
    def to_dict(self):
        return {
            'id': self.id,
            'visa_id': self.visa_id,
            'document_type': self.document_type,
            'file_path': self.file_path,
            'file_name': self.file_name,
            'file_size': self.file_size,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
            'status': self.status
        }