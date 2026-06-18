# src/routes/campaigns.py
from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.campaign import Campaign
from src.models.package import Package
from sqlalchemy.orm import selectinload
from datetime import datetime

campaigns_bp = Blueprint('campaigns', __name__)

@campaigns_bp.route('/campaigns', methods=['GET'])
def get_campaigns():
    campaigns = Campaign.query.options(selectinload(Campaign.packages)).order_by(Campaign.start_date.desc()).all()
    return jsonify({'campaigns': [c.to_dict() for c in campaigns]})

@campaigns_bp.route('/campaigns', methods=['POST'])
def create_campaign():
    data = request.get_json()
    # Basic validation
    if not all(k in data for k in ['name', 'type', 'start_date', 'end_date', 'total_seats']):
        return jsonify({'error': 'Missing required fields'}), 400

    new_campaign = Campaign(
        name=data['name'],
        type=data['type'],
        start_date=datetime.fromisoformat(data['start_date']).date(),
        end_date=datetime.fromisoformat(data['end_date']).date(),
        total_seats=int(data['total_seats']),
        description=data.get('description')
    )

    # Link packages
    if 'package_ids' in data:
        for pkg_id in data['package_ids']:
            pkg = Package.query.get(pkg_id)
            if pkg:
                new_campaign.packages.append(pkg)
    
    db.session.add(new_campaign)
    db.session.commit()
    return jsonify({'message': 'Campaign created', 'campaign': new_campaign.to_dict()}), 201

@campaigns_bp.route('/campaigns/<int:campaign_id>', methods=['PUT'])
def update_campaign(campaign_id):
    campaign = Campaign.query.get_or_404(campaign_id)
    data = request.get_json()

    campaign.name = data.get('name', campaign.name)
    campaign.type = data.get('type', campaign.type)
    campaign.start_date = datetime.fromisoformat(data.get('start_date')).date() if data.get('start_date') else campaign.start_date
    campaign.end_date = datetime.fromisoformat(data.get('end_date')).date() if data.get('end_date') else campaign.end_date
    campaign.total_seats = int(data.get('total_seats', campaign.total_seats))
    campaign.description = data.get('description', campaign.description)
    campaign.status = data.get('status', campaign.status)

    if 'package_ids' in data:
        campaign.packages.clear()
        for pkg_id in data['package_ids']:
            pkg = Package.query.get(pkg_id)
            if pkg:
                campaign.packages.append(pkg)

    db.session.commit()
    return jsonify({'message': 'Campaign updated', 'campaign': campaign.to_dict()})

@campaigns_bp.route('/campaigns/<int:campaign_id>', methods=['DELETE'])
def delete_campaign(campaign_id):
    campaign = Campaign.query.get_or_404(campaign_id)
    
    campaign.packages.clear()
    db.session.commit()
    
    db.session.delete(campaign)
    db.session.commit()
    return jsonify({'message': 'Campaign deleted'})