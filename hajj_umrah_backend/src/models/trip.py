# src/models/trip.py

from .user import db
import enum

# تعريف الحالات المحتملة للمرحلة باستخدام Enum لضمان التناسق
class StageStatus(enum.Enum):
    PENDING = 'pending'
    IN_PROGRESS = 'in-progress'
    COMPLETED = 'completed'
    CANCELLED = 'cancelled'

# هذا هو جدول الربط الذي يتيح ربط كل رحلة بأكثر من مجموعة
# ويسمح للمجموعة بأن تكون جزءًا من أكثر من رحلة إذا لزم الأمر
trip_groups = db.Table('trip_groups',
    db.Column('trip_id', db.Integer, db.ForeignKey('trips.id'), primary_key=True),
    db.Column('group_id', db.Integer, db.ForeignKey('groups.id'), primary_key=True)
)

class Trip(db.Model):
    __tablename__ = 'trips'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False, unique=True)
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=False)

    # العلاقة مع مراحل الرحلة: إذا حُذفت الرحلة، تُحذف كل مراحلها
    stages = db.relationship('TripStage', backref='trip', lazy=True, cascade="all, delete-orphan")

    # العلاقة مع المجموعات (من ملف group.py) عبر جدول الربط
    groups = db.relationship('Group', secondary=trip_groups, lazy='subquery',
                            backref=db.backref('trips', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'start_date': self.start_date.isoformat(),
            'end_date': self.end_date.isoformat(),
            'groups': [group.id for group in self.groups]
        }

class TripStage(db.Model):
    __tablename__ = 'trip_stages'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    date = db.Column(db.Date, nullable=False)
    time = db.Column(db.Time, nullable=False)
    status = db.Column(db.Enum(StageStatus), default=StageStatus.PENDING, nullable=False)

    # المفتاح الأجنبي لربط المرحلة بالرحلة الأم
    trip_id = db.Column(db.Integer, db.ForeignKey('trips.id'), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'date': self.date.isoformat(),
            'time': self.time.strftime('%H:%M'),
            'status': self.status.value, # نستخدم .value لجلب القيمة النصية من الـ Enum
            'trip_id': self.trip_id
        }