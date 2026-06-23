from flask import Blueprint, request, jsonify
from database import db
from auth import login_required, get_current_user_id
import models

bp = Blueprint('alerts', __name__)

@bp.route("/", methods=["GET"])
@login_required
def list_alerts():
    user_id = get_current_user_id()
    alerts = models.Alert.query.filter_by(user_id=user_id).order_by(
        models.Alert.created_date.desc()
    ).all()
    return jsonify([{
        "id": a.id,
        "user_id": a.user_id,
        "alert_type": a.alert_type,
        "channel": a.channel,
        "priority": a.priority,
        "message": a.message,
        "is_read": a.is_read,
        "created_date": a.created_date.isoformat()
    } for a in alerts])

@bp.route("/", methods=["POST"])
@login_required
def create_alert():
    user_id = get_current_user_id()
    data = request.get_json()
    alert = models.Alert(user_id=user_id, **data)
    db.session.add(alert)
    db.session.commit()
    return jsonify({
        "id": alert.id,
        "user_id": alert.user_id,
        "alert_type": alert.alert_type,
        "channel": alert.channel,
        "priority": alert.priority,
        "message": alert.message,
        "is_read": alert.is_read,
        "created_date": alert.created_date.isoformat()
    }), 201

@bp.route("/bulk", methods=["POST"])
@login_required
def bulk_create():
    user_id = get_current_user_id()
    data = request.get_json()
    alerts = [models.Alert(user_id=user_id, **d) for d in data]
    db.session.add_all(alerts)
    db.session.commit()
    return jsonify({"created": len(alerts)})

@bp.route("/<int:alert_id>/read", methods=["PATCH"])
@login_required
def mark_read(alert_id):
    user_id = get_current_user_id()
    alert = models.Alert.query.filter_by(id=alert_id, user_id=user_id).first()
    if not alert:
        return jsonify({"detail": "Alert not found"}), 404
    alert.is_read = True
    db.session.commit()
    return jsonify({"ok": True})

@bp.route("/clear", methods=["DELETE"])
@login_required
def clear_all_alerts():
    user_id = get_current_user_id()
    deleted = models.Alert.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return jsonify({"deleted": deleted})