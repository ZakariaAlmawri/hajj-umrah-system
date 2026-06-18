from sqlalchemy import Column, Integer, String, Date, DateTime, Text, Enum, ForeignKey
from sqlalchemy.orm import relationship
from src.models.user import db
import enum
from datetime import datetime

class VisaStatus(enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    EXPIRED = "expired"
    CANCELLED = "cancelled"

class VisaType(enum.Enum):
    HAJJ = "hajj"
    UMRAH = "umrah"

class Visa(db.Model):
    __tablename__ = 'visas'
    
    id = Column(Integer, primary_key=True)
    customer_id = Column(Integer, ForeignKey('customers.id'), nullable=False)
    group_id = Column(Integer, ForeignKey('groups.id'), nullable=True)
    trip_id = Column(Integer, ForeignKey('trips.id'), nullable=True)
    
    visa_type = Column(Enum(VisaType), nullable=False)
    status = Column(Enum(VisaStatus), default=VisaStatus.PENDING)
    
    submission_date = Column(Date, nullable=False)
    approval_date = Column(Date, nullable=True)
    expiry_date = Column(Date, nullable=True)
    
    visa_number = Column(String(50), nullable=True, unique=True)
    passport_number = Column(String(20), nullable=False)
    
    document_path = Column(String(255), nullable=True)
    notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # العلاقات
    customer = relationship("Customer", backref="visas")
    group = relationship("Group", backref="visas")
    trip = relationship("Trip", backref="visas")
    documents = relationship("VisaDocument", backref="visa", cascade="all, delete-orphan")
    history = relationship("VisaHistory", backref="visa", cascade="all, delete-orphan")
    
    def to_dict(self):
        return {
            'id': self.id,
            'customer_id': self.customer_id,
            'customer_name': self.customer.name if self.customer else None,
            'group_id': self.group_id,
            'group_name': self.group.name if self.group else None,
            'trip_id': self.trip_id,
            'trip_name': self.trip.name if self.trip else None,
            'visa_type': self.visa_type.value,
            'status': self.status.value,
            'submission_date': self.submission_date.isoformat() if self.submission_date else None,
            'approval_date': self.approval_date.isoformat() if self.approval_date else None,
            'expiry_date': self.expiry_date.isoformat() if self.expiry_date else None,
            'visa_number': self.visa_number,
            'passport_number': self.passport_number,
            'document_path': self.document_path,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }