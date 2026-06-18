import os
import sys
# DON'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory, jsonify
from flask_cors import CORS
from src.models.user import db
from flask_migrate import Migrate

# --- استيراد المسارات (Blueprints) ---
from src.routes.auth import auth_bp
from src.routes.user import user_bp
from src.routes.agents import agents_bp
from src.routes.suppliers import suppliers_bp
from src.routes.agent_invoices import agent_invoices_bp
from src.routes.purchase_invoices import purchase_invoices_bp
from src.routes.company_info import company_info_bp
from src.routes.roles import roles_bp
from src.routes.expenses import expenses_bp
from src.routes.currencies import currencies_bp
from src.routes.banks import banks_bp
from src.routes.cash_boxes import cash_boxes_bp
from src.routes.cities import cities_bp
from src.routes.ratings import ratings_bp
from src.routes.hotels import hotels_bp
from src.routes.bus_types import bus_types_bp
from src.routes.transportations import transportations_bp
from src.routes.catering_types import catering_types_bp
from src.routes.catering import catering_bp
from src.routes.service_categories import service_categories_bp
from src.routes.other_services import other_services_bp
from src.routes.customers import customers_bp # <-- أضف هذا السطر
from src.routes.contracts import contracts_bp # <-- استيراد جديد
from src.routes.receipt_vouchers import receipt_vouchers_bp
from src.routes.payment_vouchers import payment_vouchers_bp
from src.routes.stats import stats_bp
from src.routes.trip_plans import plans_bp # <-- Add this import
# إضافة الاستيراد
from src.routes.visas import visas_bp

# تسجيل المسار
from src.routes.groups import groups_bp
from src.routes.trips import trips_bp
# في قسم تسجيل المسارات
# --- استيراد أمر الـ Seeding الجديد ---
from src.seed import seed_db_command
from src.routes.packages import packages_bp # <-- استيراد جديد
from src.routes.campaigns import campaigns_bp
app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), 'static'))
app.config['SECRET_KEY'] = 'asdf#FGSgvasgf$5$WGT'
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://hajj_user:hajj_password123@localhost/hajj_umrah_db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

CORS(app, origins=['http://alwhashiagency.com', 'https://alwhashiagency.com', 'http://www.alwhashiagency.com', 'https://www.alwhashiagency.com'], supports_credentials=True)


db.init_app(app)
migrate = Migrate(app, db)

# --- تسجيل أمر الـ Seeding في التطبيق ---
app.cli.add_command(seed_db_command)

# --- تسجيل جميع المسارات (Blueprints) ---
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(user_bp, url_prefix='/api')
app.register_blueprint(agents_bp, url_prefix='/api')
app.register_blueprint(suppliers_bp, url_prefix='/api')
app.register_blueprint(agent_invoices_bp, url_prefix='/api')
app.register_blueprint(purchase_invoices_bp, url_prefix='/api')
app.register_blueprint(company_info_bp, url_prefix='/api')
app.register_blueprint(roles_bp, url_prefix='/api')
app.register_blueprint(expenses_bp, url_prefix='/api')
app.register_blueprint(currencies_bp, url_prefix='/api')
app.register_blueprint(banks_bp, url_prefix='/api')
app.register_blueprint(cash_boxes_bp, url_prefix='/api')
app.register_blueprint(cities_bp, url_prefix='/api')
app.register_blueprint(ratings_bp, url_prefix='/api')
app.register_blueprint(hotels_bp, url_prefix='/api')
app.register_blueprint(bus_types_bp, url_prefix='/api')
app.register_blueprint(transportations_bp, url_prefix='/api')
app.register_blueprint(catering_types_bp, url_prefix='/api')
app.register_blueprint(catering_bp, url_prefix='/api')
app.register_blueprint(service_categories_bp, url_prefix='/api')
app.register_blueprint(other_services_bp, url_prefix='/api')
app.register_blueprint(packages_bp, url_prefix='/api') # <-- تسجيل جديد
app.register_blueprint(campaigns_bp, url_prefix='/api')
app.register_blueprint(customers_bp, url_prefix='/api') # <-- أضف هذا السطر
app.register_blueprint(contracts_bp, url_prefix='/api') # <-- تسجيل جديد
app.register_blueprint(receipt_vouchers_bp, url_prefix='/api')
app.register_blueprint(payment_vouchers_bp, url_prefix='/api')
app.register_blueprint(groups_bp, url_prefix='/api')
app.register_blueprint(trips_bp, url_prefix='/api') 
app.register_blueprint(plans_bp, url_prefix='/api') # <-- Register it
app.register_blueprint(visas_bp, url_prefix='/api')
app.register_blueprint(stats_bp, url_prefix='/api')

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    static_folder_path = app.static_folder
    if static_folder_path is None:
            return "Static folder not configured", 404

    if path != "" and os.path.exists(os.path.join(static_folder_path, path)):
        return send_from_directory(static_folder_path, path)
    else:
        index_path = os.path.join(static_folder_path, 'index.html')
        if os.path.exists(index_path):
            return send_from_directory(static_folder_path, 'index.html')
        else:
            return "index.html not found", 404

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Resource not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({'error': 'Internal server error'}), 500

@app.route('/uploads/<path:path>')
def uploaded_file(path):
    # ../uploads هو المسار الصحيح بالنسبة لمجلد src
    return send_from_directory('../uploads', path)

if __name__ == '__main__':
   app.run(host='0.0.0.0', port=5000)