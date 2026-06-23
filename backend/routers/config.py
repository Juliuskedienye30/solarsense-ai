from flask import Blueprint, request, jsonify
from database import db
from auth import login_required, get_current_user_id
import models

bp = Blueprint('config', __name__)

@bp.route("/", methods=["GET"])
@login_required
def get_config():
    user_id = get_current_user_id()
    config = models.SystemConfig.query.filter_by(user_id=user_id).first()
    if not config:
        config = models.SystemConfig(user_id=user_id)
        db.session.add(config)
        db.session.commit()
    return jsonify({
        "id": config.id,
        "user_id": config.user_id,
        "battery_capacity_ah": config.battery_capacity_ah,
        "battery_voltage": config.battery_voltage,
        "num_solar_panels": config.num_solar_panels,
        "panel_wattage": config.panel_wattage,
        "inverter_capacity": config.inverter_capacity,
        "installation_date": config.installation_date,
        "latitude": config.latitude,
        "longitude": config.longitude,
        "preferred_language": config.preferred_language,
        "alert_sms": config.alert_sms,
        "alert_email": config.alert_email,
        "alert_whatsapp": config.alert_whatsapp,
        "voice_enabled": config.voice_enabled,
        "font_size": config.font_size,
        "high_contrast": config.high_contrast,
        "dark_mode": config.dark_mode
    })

@bp.route("/", methods=["PUT"])
@login_required
def update_config():
    user_id = get_current_user_id()
    data = request.get_json()
    config = models.SystemConfig.query.filter_by(user_id=user_id).first()
    if not config:
        config = models.SystemConfig(user_id=user_id)
        db.session.add(config)
    
    for key, value in data.items():
        setattr(config, key, value)
    db.session.commit()
    
    return jsonify({
        "id": config.id,
        "user_id": config.user_id,
        "battery_capacity_ah": config.battery_capacity_ah,
        "battery_voltage": config.battery_voltage,
        "num_solar_panels": config.num_solar_panels,
        "panel_wattage": config.panel_wattage,
        "inverter_capacity": config.inverter_capacity,
        "installation_date": config.installation_date,
        "latitude": config.latitude,
        "longitude": config.longitude,
        "preferred_language": config.preferred_language,
        "alert_sms": config.alert_sms,
        "alert_email": config.alert_email,
        "alert_whatsapp": config.alert_whatsapp,
        "voice_enabled": config.voice_enabled,
        "font_size": config.font_size,
        "high_contrast": config.high_contrast,
        "dark_mode": config.dark_mode
    })