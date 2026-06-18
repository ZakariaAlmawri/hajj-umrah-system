# src/models/role_permission.py
from src.models.user import db, user_roles, role_permissions

class Role(db.Model):
    __tablename__ = 'roles'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), unique=True, nullable=False)
    description = db.Column(db.String(255))
    permissions = db.relationship('Permission', secondary=role_permissions, lazy='subquery',
        backref=db.backref('roles', lazy=True))

    def to_dict(self):
        return {'id': self.id, 'name': self.name, 'description': self.description}

class Permission(db.Model):
    __tablename__ = 'permissions'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), unique=True, nullable=False) # مثل: "manage_users", "view_reports"

    def to_dict(self):
        return {'id': self.id, 'name': self.name}