from src.models.user import db

class CompanyInfo(db.Model):
    __tablename__ = 'company_info'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), default='اسم الشركة')
    address = db.Column(db.Text)
    phone = db.Column(db.String(50))
    email = db.Column(db.String(120))
    commercial_register = db.Column(db.String(100))
    tax_number = db.Column(db.String(100))
    website = db.Column(db.String(255))
    description = db.Column(db.Text)
    logo_url = db.Column(db.String(255)) # لتخزين مسار الشعار

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'address': self.address,
            'phone': self.phone,
            'email': self.email,
            'commercial_register': self.commercial_register,
            'tax_number': self.tax_number,
            'website': self.website,
            'description': self.description,
            'logo_url': self.logo_url
        }