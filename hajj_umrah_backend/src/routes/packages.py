from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.package import Package
from src.models.other_service import OtherService
from sqlalchemy.orm import joinedload, selectinload

packages_bp = Blueprint('packages', __name__)

@packages_bp.route('/packages', methods=['GET'])
def get_packages():
    """Get all packages with their related data."""
    packages = Package.query.options(
        selectinload(Package.other_services),
        joinedload(Package.hotel),
        joinedload(Package.transportation),
        joinedload(Package.catering),
        joinedload(Package.currency)
    ).order_by(Package.name).all()
    return jsonify({'packages': [p.to_dict() for p in packages]})

@packages_bp.route('/packages', methods=['POST'])
def create_package():
    """Create a new package."""
    data = request.get_json()
    required_fields = [
        'name', 'type', 'duration', 'room_occupancy_basis', 'total_cost',
        'profit_margin', 'total_price', 'currency_id'
    ]
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400

    new_package = Package(
        name=data.get('name'),
        type=data.get('type'),
        duration=data.get('duration'),
        room_occupancy_basis=data.get('room_occupancy_basis'),
        total_cost=data.get('total_cost'),
        profit_margin=data.get('profit_margin'),
        total_price=data.get('total_price'),
        description=data.get('description'),
        currency_id=data.get('currency_id'),
        hotel_id=data.get('hotel_id'),
        transportation_id=data.get('transportation_id'),
        catering_id=data.get('catering_id'),
    )

    # Handle many-to-many relationship for other_services
    if 'other_service_ids' in data:
        for service_id in data['other_service_ids']:
            service = OtherService.query.get(service_id)
            if service:
                new_package.other_services.append(service)
    
    db.session.add(new_package)
    db.session.commit()
    # Eagerly load relationships for the response
    db.session.refresh(new_package)
    return jsonify({'message': 'Package created successfully', 'package': new_package.to_dict()}), 201

@packages_bp.route('/packages/<int:package_id>', methods=['PUT'])
def update_package(package_id):
    """Update an existing package."""
    package = Package.query.get_or_404(package_id)
    data = request.get_json()

    package.name = data.get('name', package.name)
    package.type = data.get('type', package.type)
    package.duration = data.get('duration', package.duration)
    package.room_occupancy_basis = data.get('room_occupancy_basis', package.room_occupancy_basis)
    package.total_cost = data.get('total_cost', package.total_cost)
    package.profit_margin = data.get('profit_margin', package.profit_margin)
    package.total_price = data.get('total_price', package.total_price)
    package.description = data.get('description', package.description)
    package.status = data.get('status', package.status)
    package.currency_id = data.get('currency_id', package.currency_id)
    package.hotel_id = data.get('hotel_id', package.hotel_id)
    package.transportation_id = data.get('transportation_id', package.transportation_id)
    package.catering_id = data.get('catering_id', package.catering_id)

    # Update many-to-many relationship
    if 'other_service_ids' in data:
        package.other_services.clear()  # Remove existing services
        for service_id in data['other_service_ids']:
            service = OtherService.query.get(service_id)
            if service:
                package.other_services.append(service)

    db.session.commit()
    db.session.refresh(package)
    return jsonify({'message': 'Package updated successfully', 'package': package.to_dict()})

@packages_bp.route('/packages/<int:package_id>', methods=['DELETE'])
def delete_package(package_id):
    """Delete a package."""
    package = Package.query.get_or_404(package_id)
    
    # Manually clear the many-to-many relationship before deleting
    package.other_services.clear()
    db.session.commit()

    db.session.delete(package)
    db.session.commit()
    return jsonify({'message': 'Package deleted successfully'})