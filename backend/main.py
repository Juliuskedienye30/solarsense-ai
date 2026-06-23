from asgiref.wsgi import WsgiToAsgi
from flask import Flask, jsonify
from flask_cors import CORS

from database import init_db
import models

flask_app = Flask(__name__)
CORS(flask_app, origins=["http://localhost:5173", "http://127.0.0.1:5173"])

init_db(flask_app)

from routers import auth, battery, energy, predictions, alerts, config, admin, weather, ai

flask_app.register_blueprint(auth.bp, url_prefix="/api/auth")
flask_app.register_blueprint(battery.bp, url_prefix="/api/battery")
flask_app.register_blueprint(energy.bp, url_prefix="/api/energy")
flask_app.register_blueprint(predictions.bp, url_prefix="/api/predictions")
flask_app.register_blueprint(alerts.bp, url_prefix="/api/alerts")
flask_app.register_blueprint(config.bp, url_prefix="/api/config")
flask_app.register_blueprint(admin.bp, url_prefix="/api/admin")
flask_app.register_blueprint(weather.bp, url_prefix="")
flask_app.register_blueprint(ai.bp, url_prefix="")

@flask_app.route("/")
def root():
    return jsonify({"status": "ok", "message": "SolarSense AI API is running"})

@flask_app.route("/health")
def health():
    return jsonify({"status": "healthy"})

app = WsgiToAsgi(flask_app)

if __name__ == "__main__":
    flask_app.run(host="0.0.0.0", port=8000, debug=True)
