# src/models/campaign.py
from .user import db
from datetime import datetime

# Association Table for Many-to-Many relationship between Campaign and Package
campaign_packages = db.Table('campaign_packages',
    db.Column('campaign_id', db.Integer, db.ForeignKey('campaigns.id'), primary_key=True),
    db.Column('package_id', db.Integer, db.ForeignKey('packages.id'), primary_key=True)
)

class Campaign(db.Model):
    __tablename__ = 'campaigns'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    type = db.Column(db.String(50), nullable=False)  # 'حج' or 'عمرة'
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=False)
    total_seats = db.Column(db.Integer, nullable=False)
    booked_seats = db.Column(db.Integer, nullable=False, default=0)
    description = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(50), nullable=False, default='active') # active, completed, cancelled

    # Many-to-Many relationship with Package
    packages = db.relationship('Package', secondary=campaign_packages,
                               backref=db.backref('campaigns', lazy='dynamic'))

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'type': self.type,
            'start_date': self.start_date.isoformat(),
            'end_date': self.end_date.isoformat(),
            'total_seats': self.total_seats,
            'booked_seats': self.booked_seats,
            'description': self.description,
            'status': self.status,
            'packages': [pkg.to_dict() for pkg in self.packages]
        }