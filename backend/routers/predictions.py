from flask import Blueprint, request, jsonify
from database import db
from auth import login_required, get_current_user_id
import models

bp = Blueprint('predictions', __name__)

@bp.route("/", methods=["GET"])
@login_required
def list_predictions():
    user_id = get_current_user_id()
    limit = request.args.get("limit", 20, type=int)
    preds = models.AIPrediction.query.filter_by(user_id=user_id).order_by(
        models.AIPrediction.created_date.desc()
    ).limit(limit).all()
    return jsonify([{
        "id": p.id,
        "user_id": p.user_id,
        "prediction_type": p.prediction_type,
        "depletion_hours": p.depletion_hours,
        "generation_forecast_kwh": p.generation_forecast_kwh,
        "recommendation": p.recommendation,
        "confidence": p.confidence,
        "input_battery_level": p.input_battery_level,
        "input_weather": p.input_weather,
        "created_date": p.created_date.isoformat()
    } for p in preds])

@bp.route("/", methods=["POST"])
@login_required
def create_prediction():
    user_id = get_current_user_id()
    data = request.get_json()
    pred = models.AIPrediction(user_id=user_id, **data)
    db.session.add(pred)
    db.session.commit()
    return jsonify({
        "id": pred.id,
        "user_id": pred.user_id,
        "prediction_type": pred.prediction_type,
        "depletion_hours": pred.depletion_hours,
        "generation_forecast_kwh": pred.generation_forecast_kwh,
        "recommendation": pred.recommendation,
        "confidence": pred.confidence,
        "input_battery_level": pred.input_battery_level,
        "input_weather": pred.input_weather,
        "created_date": pred.created_date.isoformat()
    }), 201

@bp.route("/bulk", methods=["POST"])
@login_required
def bulk_create():
    user_id = get_current_user_id()
    data = request.get_json()
    preds = [models.AIPrediction(user_id=user_id, **d) for d in data]
    db.session.add_all(preds)
    db.session.commit()
    return jsonify({"created": len(preds)})