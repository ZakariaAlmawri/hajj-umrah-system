# src/seed.py

from flask.cli import with_appcontext
import click
from .models.user import db
from .models.role_permission import Role, Permission
from .models.user import User
from .models.currency import Currency
from .models.expense_category import ExpenseCategory
from .models.city import City
from .models.rating import Rating
from .models.bus_type import BusType
from .models.catering_type import CateringType
from .models.service_category import ServiceCategory


# إنشاء أمر جديد لسطر الأوامر باسم "seed-db"
@click.command('seed-db')
@with_appcontext
def seed_db_command():
    """Initializes the database with default data."""
    
    # --- Seeding logic starts here ---

    if ServiceCategory.query.count() == 0:
        print("Seeding default service categories...")
        default_categories = ['نقل', 'مساعدة', 'سياحة', 'تسوق', 'طبية', 'تقنية']
        for cat_name in default_categories:
            db.session.add(ServiceCategory(name=cat_name))
        db.session.commit()
        print("Default service categories created.")

    if CateringType.query.count() == 0:
        print("Seeding default catering types...")
        default_types = ['إفطار', 'وجبات كاملة', 'بوفيه', 'وجبات خفيفة']
        for type_name in default_types:
            db.session.add(CateringType(name=type_name))
        db.session.commit()
        print("Default catering types created.")

    if City.query.count() == 0:
        print("Seeding default cities...")
        default_cities = ['مكة المكرمة', 'المدينة المنورة', 'جدة']
        for city_name in default_cities:
            db.session.add(City(name=city_name))
        db.session.commit()
        print("Default cities created.")

    if Rating.query.count() == 0:
        print("Seeding default ratings...")
        default_ratings = ['3', '4', '5']
        for rating_value in default_ratings:
            db.session.add(Rating(value=rating_value))
        db.session.commit()
        print("Default ratings created.")

    if BusType.query.count() == 0:
        print("Seeding default bus types...")
        default_types = ['VIP', 'فاخر', 'عادي', 'اقتصادي']
        for type_name in default_types:
            db.session.add(BusType(name=type_name))
        db.session.commit()
        print("Default bus types created.")

    if ExpenseCategory.query.count() == 0:
        print("Seeding default expense categories...")
        default_categories = ['نقل', 'إقامة', 'طعام', 'إدارية', 'تسويق', 'أخرى']
        for cat_name in default_categories:
            db.session.add(ExpenseCategory(name=cat_name))
        db.session.commit()
        print("Default expense categories created.")

    if Currency.query.count() == 0:
        print("Seeding default currency...")
        default_currency = Currency(
            code='YER', name='ريال يمني', symbol='ر.ي',
            exchange_rate=1.0, is_default=True
        )
        db.session.add(default_currency)
        db.session.commit()
        print("Default currency (YER) created.")

    # Seeding Roles, Permissions, and Admin User
    perm_list = [
        'manage_settings', 'manage_users', 'manage_roles',
        'manage_services', 'manage_campaigns', 'manage_contracts',
        'manage_customers', 'manage_financials', 'manage_agents',
        'manage_suppliers', 'manage_invoices', 'manage_trips', 'view_reports'
    ]
    for perm_name in perm_list:
        if not Permission.query.filter_by(name=perm_name).first():
            db.session.add(Permission(name=perm_name))
            
    admin_role = Role.query.filter_by(name='Admin').first()
    if not admin_role:
        admin_role = Role(name='Admin', description='Administrator with all permissions')
        db.session.add(admin_role)
        
    all_permissions = Permission.query.all()
    admin_role.permissions = all_permissions
    
    admin_user = User.query.filter_by(username='admin').first()
    if not admin_user:
        admin_user = User(
            username='admin', email='admin@hajjumrah.com', is_active=True
        )
        admin_user.set_password('admin123')
        db.session.add(admin_user)
    
    if admin_role not in admin_user.roles:
        admin_user.roles.append(admin_role)

    db.session.commit()
    print("Default roles, permissions, and admin user checked/created.")
    print("Database has been seeded successfully!")