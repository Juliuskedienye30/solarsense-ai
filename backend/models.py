from database import db

class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True, index=True)
    email = db.Column(db.String, unique=True, index=True, nullable=False)
    full_name = db.Column(db.String, nullable=True)
    hashed_password = db.Column(db.String, nullable=False)
    role = db.Column(db.String, default="user")
    reset_token = db.Column(db.String, nullable=True)
    reset_token_expires = db.Column(db.DateTime(timezone=True), nullable=True)
    created_date = db.Column(db.DateTime(timezone=True), server_default=db.func.now())

class BatteryReading(db.Model):
    __tablename__ = "battery_readings"
    id = db.Column(db.Integer, primary_key=True, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    charge_level = db.Column(db.Float, nullable=False)
    voltage = db.Column(db.Float, nullable=True)
    current_draw = db.Column(db.Float, nullable=True)
    temperature = db.Column(db.Float, nullable=True)
    health_status = db.Column(db.String, default="good")
    risk_level = db.Column(db.String, default="low")
    notes = db.Column(db.Text, nullable=True)
    created_date = db.Column(db.DateTime(timezone=True), server_default=db.func.now())

class EnergyUsage(db.Model):
    __tablename__ = "energy_usage"
    id = db.Column(db.Integer, primary_key=True, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    date = db.Column(db.String, nullable=False)
    consumption_kwh = db.Column(db.Float, nullable=False)
    solar_generation_kwh = db.Column(db.Float, default=0)
    lighting = db.Column(db.Float, default=0)
    refrigerator = db.Column(db.Float, default=0)
    phone_charging = db.Column(db.Float, default=0)
    tv = db.Column(db.Float, default=0)
    water_pump = db.Column(db.Float, default=0)
    other = db.Column(db.Float, default=0)
    created_date = db.Column(db.DateTime(timezone=True), server_default=db.func.now())

class AIPrediction(db.Model):
    __tablename__ = "ai_predictions"
    id = db.Column(db.Integer, primary_key=True, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    prediction_type = db.Column(db.String, default="depletion")
    depletion_hours = db.Column(db.Float, nullable=True)
    generation_forecast_kwh = db.Column(db.Float, nullable=True)
    recommendation = db.Column(db.Text, nullable=True)
    confidence = db.Column(db.Float, nullable=True)
    input_battery_level = db.Column(db.Float, nullable=True)
    input_weather = db.Column(db.String, nullable=True)
    created_date = db.Column(db.DateTime(timezone=True), server_default=db.func.now())

class Alert(db.Model):
    __tablename__ = "alerts"
    id = db.Column(db.Integer, primary_key=True, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    alert_type = db.Column(db.String, nullable=False)
    channel = db.Column(db.String, default="in_app")
    priority = db.Column(db.String, default="medium")
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_date = db.Column(db.DateTime(timezone=True), server_default=db.func.now())

class SystemConfig(db.Model):
    __tablename__ = "system_configs"
    id = db.Column(db.Integer, primary_key=True, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)
    battery_capacity_ah = db.Column(db.Float, default=200)
    battery_voltage = db.Column(db.Float, default=12)
    num_solar_panels = db.Column(db.Integer, default=4)
    panel_wattage = db.Column(db.Float, default=300)
    inverter_capacity = db.Column(db.Float, default=3000)
    installation_date = db.Column(db.String, nullable=True)
    latitude = db.Column(db.Float, default=-1.2921)
    longitude = db.Column(db.Float, default=36.8219)
    preferred_language = db.Column(db.String, default="en")
    alert_sms = db.Column(db.Boolean, default=False)
    alert_email = db.Column(db.Boolean, default=True)
    alert_whatsapp = db.Column(db.Boolean, default=False)
    voice_enabled = db.Column(db.Boolean, default=True)
    font_size = db.Column(db.String, default="normal")
    high_contrast = db.Column(db.Boolean, default=False)
    dark_mode = db.Column(db.Boolean, default=False)