from flask import Blueprint, request, jsonify
from database import db
from auth import login_required, get_current_user_id
import models

bp = Blueprint('energy', __name__)

def energy_payload(data):
    return {
        "date": data.get("date"),
        "consumption_kwh": data.get("consumption_kwh"),
        "solar_generation_kwh": data.get("solar_generation_kwh", 0),
        "lighting": data.get("lighting", 0),
        "refrigerator": data.get("refrigerator", 0),
        "phone_charging": data.get("phone_charging", 0),
        "tv": data.get("tv", 0),
        "water_pump": data.get("water_pump", 0),
        "other": data.get("other", 0),
    }

def energy_response(record):
    return {
        "id": record.id,
        "user_id": record.user_id,
        "date": record.date,
        "consumption_kwh": record.consumption_kwh,
        "solar_generation_kwh": record.solar_generation_kwh,
        "lighting": record.lighting,
        "refrigerator": record.refrigerator,
        "phone_charging": record.phone_charging,
        "tv": record.tv,
        "water_pump": record.water_pump,
        "other": record.other,
        "created_date": record.created_date.isoformat()
    }

@bp.route("/", methods=["GET"])
@login_required
def list_energy():
    user_id = get_current_user_id()
    limit = request.args.get("limit", 30, type=int)
    records = models.EnergyUsage.query.filter_by(user_id=user_id).order_by(
        models.EnergyUsage.date.desc()
    ).limit(limit).all()
    return jsonify([energy_response(r) for r in records])

@bp.route("/", methods=["POST"])
@login_required
def create_energy():
    user_id = get_current_user_id()
    data = request.get_json() or {}
    record = models.EnergyUsage(user_id=user_id, **energy_payload(data))
    db.session.add(record)
    db.session.commit()
    return jsonify(energy_response(record)), 201

@bp.route("/bulk", methods=["POST"])
@login_required
def bulk_create():
    user_id = get_current_user_id()
    data = request.get_json() or []
    records = [models.EnergyUsage(user_id=user_id, **energy_payload(d)) for d in data]
    db.session.add_all(records)
    db.session.commit()
    return jsonify({"created": len(records)})
