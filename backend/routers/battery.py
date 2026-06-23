from flask import Blueprint, request, jsonify
from database import db
from auth import login_required, get_current_user_id
import models

bp = Blueprint('battery', __name__)

@bp.route("/", methods=["GET"])
@login_required
def list_readings():
    user_id = get_current_user_id()
    limit = request.args.get("limit", 48, type=int)
    readings = models.BatteryReading.query.filter_by(user_id=user_id).order_by(
        models.BatteryReading.created_date.desc()
    ).limit(limit).all()
    return jsonify([{
        "id": r.id,
        "user_id": r.user_id,
        "charge_level": r.charge_level,
        "voltage": r.voltage,
        "current_draw": r.current_draw,
        "temperature": r.temperature,
        "health_status": r.health_status,
        "risk_level": r.risk_level,
        "notes": r.notes,
        "created_date": r.created_date.isoformat()
    } for r in readings])

@bp.route("/", methods=["POST"])
@login_required
def create_reading():
    user_id = get_current_user_id()
    data = request.get_json()
    reading = models.BatteryReading(user_id=user_id, **data)
    db.session.add(reading)
    db.session.commit()
    return jsonify({
        "id": reading.id,
        "user_id": reading.user_id,
        "charge_level": reading.charge_level,
        "voltage": reading.voltage,
        "current_draw": reading.current_draw,
        "temperature": reading.temperature,
        "health_status": reading.health_status,
        "risk_level": reading.risk_level,
        "notes": reading.notes,
        "created_date": reading.created_date.isoformat()
    }), 201

@bp.route("/bulk", methods=["POST"])
@login_required
def bulk_create():
    user_id = get_current_user_id()
    data = request.get_json()
    readings = [models.BatteryReading(user_id=user_id, **d) for d in data]
    db.session.add_all(readings)
    db.session.commit()
    return jsonify({"created": len(readings)})

@bp.route("/<int:reading_id>", methods=["DELETE"])
@login_required
def delete_reading(reading_id):
    user_id = get_current_user_id()
    reading = models.BatteryReading.query.filter_by(
        id=reading_id, user_id=user_id
    ).first()
    if reading:
        db.session.delete(reading)
        db.session.commit()
    return "", 204