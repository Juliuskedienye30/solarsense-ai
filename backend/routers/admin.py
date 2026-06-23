from flask import Blueprint, jsonify
from database import db
from auth import admin_required, get_current_user_id
import models

bp = Blueprint('admin', __name__)

@bp.route("/users", methods=["GET"])
@admin_required
def list_all_users():
    users = models.User.query.order_by(models.User.created_date.desc()).all()
    return jsonify([{
        "id": u.id,
        "email": u.email,
        "full_name": u.full_name,
        "role": u.role,
        "created_date": u.created_date.isoformat()
    } for u in users])

@bp.route("/users/<int:user_id>/role", methods=["PATCH"])
@admin_required
def toggle_user_role(user_id):
    admin_user_id = get_current_user_id()
    user = models.User.query.get(user_id)
    if not user:
        return jsonify({"detail": "User not found"}), 404
    if user.id == admin_user_id:
        return jsonify({"detail": "Cannot change your own role"}), 400
    user.role = "user" if user.role == "admin" else "admin"
    db.session.commit()
    return jsonify({"id": user.id, "email": user.email, "role": user.role})

@bp.route("/users/<int:user_id>", methods=["DELETE"])
@admin_required
def delete_user(user_id):
    admin_user_id = get_current_user_id()
    if user_id == admin_user_id:
        return jsonify({"detail": "Cannot delete your own account"}), 400
    user = models.User.query.get(user_id)
    if not user:
        return jsonify({"detail": "User not found"}), 404
    db.session.delete(user)
    db.session.commit()
    return jsonify({"detail": "User deleted successfully"})

@bp.route("/alerts", methods=["GET"])
@admin_required
def list_all_alerts():
    alerts = models.Alert.query.order_by(models.Alert.created_date.desc()).limit(100).all()
    return jsonify([{
        "id": a.id,
        "user_id": a.user_id,
        "alert_type": a.alert_type,
        "priority": a.priority,
        "message": a.message,
        "is_read": a.is_read,
        "created_date": a.created_date.isoformat()
    } for a in alerts])

@bp.route("/stats", methods=["GET"])
@admin_required
def get_system_stats():
    return jsonify({
        "total_users": models.User.query.count(),
        "total_battery_readings": models.BatteryReading.query.count(),
        "total_energy_records": models.EnergyUsage.query.count(),
        "total_predictions": models.AIPrediction.query.count(),
        "total_alerts": models.Alert.query.count(),
        "unread_alerts": models.Alert.query.filter_by(is_read=False).count(),
    })