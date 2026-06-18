# src/models/group.py
from .user import db
from datetime import datetime

# --- الجدول الوسيط لربط المجموعات بالحجاج (أعضاء المجموعة) ---
group_members = db.Table('group_members',
    db.Column('group_id', db.Integer, db.ForeignKey('groups.id'), primary_key=True),
    db.Column('customer_id', db.Integer, db.ForeignKey('customers.id'), primary_key=True),
    db.Column('added_at', db.DateTime, default=datetime.utcnow)
)

class Group(db.Model):
    __tablename__ = 'groups'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    capacity = db.Column(db.Integer, nullable=False)
    departure_date = db.Column(db.Date, nullable=True)
    status = db.Column(db.String(50), nullable=False, default='active') # active, full, departed, cancelled

    # --- المفاتيح الأجنبية للربط مع الجداول الأخرى ---
    campaign_id = db.Column(db.Integer, db.ForeignKey('campaigns.id'), nullable=False)
    transportation_id = db.Column(db.Integer, db.ForeignKey('transportations.id'), nullable=True)
    supervisor_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # --- العلاقات (Relationships) ---
    
    # علاقة مع جدول الحملات (كل مجموعة تتبع حملة واحدة)
    campaign = db.relationship('Campaign', backref=db.backref('groups', lazy=True))
    
    # علاقة مع جدول النقل (كل مجموعة لها حافلة واحدة)
    transportation = db.relationship('Transportation', backref=db.backref('groups', lazy=True))
    
    # علاقة مع جدول المستخدمين (لتحديد المشرف)
    supervisor = db.relationship('User', backref=db.backref('supervised_groups', lazy=True))

    # علاقة كثير-إلى-كثير مع جدول الحجاج (أعضاء المجموعة)
    members = db.relationship('Customer', secondary=group_members, lazy='subquery',
                              backref=db.backref('groups', lazy=True))

    def to_dict(self):
        """
        تحويل بيانات كائن المجموعة إلى قاموس لإرساله كـ JSON.
        """
        # حساب عدد الأعضاء الحاليين
        current_members_count = len(self.members)
        
        # ملاحظة: نموذج User لا يحتوي على حقل هاتف، سنحتاج لإضافته لاحقاً
        supervisor_phone = 'N/A' # قيمة افتراضية
        if self.supervisor and hasattr(self.supervisor, 'phone'):
             supervisor_phone = self.supervisor.phone

        return {
            'id': self.id,
            'name': self.name,
            'capacity': self.capacity,
            'currentMembers': current_members_count, # تم التعديل ليطابق الواجهة
            'departureDate': self.departure_date.isoformat() if self.departure_date else None, # تم التعديل ليطابق الواجهة
            'status': self.status,
            
            # بيانات من الجداول المرتبطة
            'campaign': self.campaign.name if self.campaign else None,
            'busNumber': self.transportation.company_name if self.transportation else None, # تم التعديل ليطابق الواجهة
            'supervisor': self.supervisor.username if self.supervisor else None,
            'supervisorPhone': supervisor_phone, # تم التعديل ليطابق الواجهة

            # حقول إضافية للواجهة الخلفية
            'campaign_id': self.campaign_id,
            'transportation_id': self.transportation_id,
            'supervisor_id': self.supervisor_id,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }

