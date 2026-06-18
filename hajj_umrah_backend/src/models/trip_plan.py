# src/models/trip_plan.py
from .user import db
from datetime import time

class TripPlan(db.Model):
    __tablename__ = 'trip_plans'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), unique=True, nullable=False)
    type = db.Column(db.String(50))  # 'Hajj' or 'Umrah'
    
    # A plan has many template stages
    plan_stages = db.relationship('PlanStage', backref='plan', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {'id': self.id, 'name': self.name, 'type': self.type}

class PlanStage(db.Model):
    __tablename__ = 'plan_stages'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    # How many days after the trip starts does this stage occur? (e.g., 0 for day 1, 1 for day 2)
    day_offset = db.Column(db.Integer, nullable=False, default=0)
    default_time = db.Column(db.Time, nullable=False, default=time(12, 0))
    plan_id = db.Column(db.Integer, db.ForeignKey('trip_plans.id'), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'day_offset': self.day_offset,
            'default_time': self.default_time.strftime('%H:%M')
        }