from flask import Blueprint, jsonify
from src.models.user import db
from src.models.campaign import Campaign
from src.models.contract import Contract
from src.models.receipt_voucher import ReceiptVoucher
from sqlalchemy import func
from datetime import datetime, date

stats_bp = Blueprint('stats', __name__)

# --- إحصائيات الإيرادات الشهرية ---
@stats_bp.route('/stats/monthly-revenue', methods=['GET'])
def get_monthly_revenue():
    try:
        today = date.today()
        start_of_month = today.replace(day=1)
        
        # --- [التصحيح النهائي هنا] ---
        # تم استخدام الاسم الصحيح للحقل وهو "date" من الموديل الذي أرسلته
        total_revenue = db.session.query(func.sum(ReceiptVoucher.amount)).filter(
            ReceiptVoucher.date >= start_of_month
        ).scalar()
        
        # scalar() قد تعيد None إذا لم تكن هناك إيرادات، لذلك نعيد 0
        return jsonify({'monthly_revenue': total_revenue or 0}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# --- إحصائيات الحملات ---
@stats_bp.route('/stats/campaigns', methods=['GET'])
def get_campaign_stats():
    try:
        # الحملات النشطة هي التي لم تنتهِ بعد
        active_campaigns = Campaign.query.filter(Campaign.end_date >= datetime.utcnow().date()).count()
        
        return jsonify({'active_campaigns': active_campaigns}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# --- إحصائيات العقود ---
@stats_bp.route('/stats/contracts', methods=['GET'])
def get_contract_stats():
    try:
        # العقود المعلقة هي التي حالتها 'pending'
        pending_contracts = Contract.query.filter_by(status='pending').count()

        return jsonify({'pending_contracts': pending_contracts}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500