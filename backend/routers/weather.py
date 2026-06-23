from flask import Blueprint, jsonify, request
import requests

bp = Blueprint("weather", __name__)

API_KEY = "1b0f0eb2926449a03ee97683c7a4339f"
BASE_URL = "https://api.openweathermap.org/data/2.5/weather"


def get_nairobi_weather():
    params = {
        "lat": -1.2921,
        "lon": 36.8219,
        "appid": API_KEY,
        "units": "metric",
    }
    resp = requests.get(BASE_URL, params=params, timeout=10)
    resp.raise_for_status()
    return resp.json()


@bp.route("/api/weather", methods=["GET"])
def weather():
    try:
        data = get_nairobi_weather()
        return jsonify(data)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 502
