# backend/seed.py
# Run: cd backend && python seed.py

import random
from datetime import datetime, timedelta, timezone

from flask import Flask
from database import db, init_db
import models
from auth import hash_password

# Initialize Flask app for database context
flask_app = Flask(__name__)
init_db(flask_app)

# ── Credentials ────────────────────────────────────────────────────────────────
USERS = [
    {
        "email": "admin@gmail.com",
        "full_name": "SolarSense Admin",
        "password": "Admin@12345",
        "role": "admin",
    },
    {
        "email": "user@gmail.com",
        "full_name": "SolarSense User",
        "password": "User@12345",
        "role": "user",
    },
]

# ── Seed functions ─────────────────────────────────────────────────────────────

def seed_users(db):
    users = []
    for u in USERS:
        existing = models.User.query.filter(models.User.email == u["email"]).first()
        if existing:
            existing.hashed_password = hash_password(u["password"])
            existing.full_name = u["full_name"]
            existing.role = u["role"]
            users.append(existing)
            print(f"  ~ Updated : {u['email']}")
        else:
            user = models.User(
                email=u["email"],
                full_name=u["full_name"],
                hashed_password=hash_password(u["password"]),
                role=u["role"],
            )
            db.session.add(user)
            users.append(user)
            print(f"  + Created : {u['email']}")
    db.session.commit()
    return users

def seed_battery_readings(db, user):
    now = datetime.now(timezone.utc)
    readings = []
    for i in range(48):
        # Simulate discharge then recharge cycle
        if i < 24:
            charge = max(10.0, 85.0 - i * 1.875)
        else:
            charge = min(100.0, 40.0 + (i - 24) * 1.875)
        charge = round(charge, 1)

        health = "excellent" if charge > 80 else ("good" if charge > 60 else ("fair" if charge > 40 else "poor"))
        risk   = "low"       if charge > 50 else ("medium" if charge > 25 else "high")

        readings.append(models.BatteryReading(
            user_id=user.id,
            charge_level=charge,
            voltage=round(11.5 + (charge / 100) * 2.5, 2),
            current_draw=round(2.0 + random.random() * 3.0, 2),
            temperature=round(28.0 + random.random() * 8.0, 1),
            health_status=health,
            risk_level=risk,
            notes=None,
        ))
    db.session.add_all(readings)
    db.session.commit()
    print(f"  + Seeded {len(readings)} battery readings")

def seed_energy_usage(db, user):
    today = datetime.now(timezone.utc).date()
    records = []
    for i in range(14):
        day = today - timedelta(days=13 - i)
        consumption = round(2.5 + random.random() * 2.5, 2)
        lighting       = round(consumption * 0.30, 2)
        refrigerator   = round(consumption * 0.25, 2)
        phone_charging = round(consumption * 0.10, 2)
        tv             = round(consumption * 0.20, 2)
        water_pump     = round(consumption * 0.10, 2)
        other          = round(max(0, consumption - lighting - refrigerator - phone_charging - tv - water_pump), 2)

        records.append(models.EnergyUsage(
            user_id=user.id,
            date=str(day),
            consumption_kwh=consumption,
            solar_generation_kwh=round(3.0 + random.random() * 3.0, 2),
            lighting=lighting,
            refrigerator=refrigerator,
            phone_charging=phone_charging,
            tv=tv,
            water_pump=water_pump,
            other=other,
        ))
    db.session.add_all(records)
    db.session.commit()
    print(f"  + Seeded {len(records)} energy usage records")

def seed_predictions(db, user):
    items = [
        ("depletion",      "sunny",        "Reduce water pump usage between 12pm–3pm to extend battery life."),
        ("generation",     "partly cloudy","Good solar conditions today. Run high-load appliances in the morning."),
        ("recommendation", "cloudy",       "Battery health is fair. Schedule a maintenance check soon."),
        ("depletion",      "sunny",        "Net energy surplus expected. Battery will be fully charged by 2pm."),
        ("generation",     "overcast",     "Cloudy forecast tomorrow. Minimize refrigerator door openings."),
    ]
    preds = []
    for pred_type, weather, rec in items:
        preds.append(models.AIPrediction(
            user_id=user.id,
            prediction_type=pred_type,
            depletion_hours=round(8.0 + random.random() * 16.0, 1),
            generation_forecast_kwh=round(3.0 + random.random() * 3.0, 2),
            recommendation=rec,
            confidence=round(70.0 + random.random() * 25.0, 1),
            input_battery_level=round(40.0 + random.random() * 45.0, 1),
            input_weather=weather,
        ))
    db.session.add_all(preds)
    db.session.commit()
    print(f"  + Seeded {len(preds)} AI predictions")

def seed_alerts(db, user):
    alert_data = [
        {
            "alert_type": "battery_low",
            "channel":    "in_app",
            "priority":   "high",
            "message":    "Battery dropped below 25%. Please reduce load immediately.",
            "is_read":    False,
        },
        {
            "alert_type": "poor_forecast",
            "channel":    "in_app",
            "priority":   "medium",
            "message":    "Overcast weather expected tomorrow. Solar generation may be 40% lower.",
            "is_read":    False,
        },
        {
            "alert_type": "health_deterioration",
            "channel":    "in_app",
            "priority":   "critical",
            "message":    "Battery health is POOR. Immediate inspection recommended.",
            "is_read":    True,
        },
        {
            "alert_type": "depletion_warning",
            "channel":    "in_app",
            "priority":   "high",
            "message":    "Estimated battery depletion in 4 hours based on current usage.",
            "is_read":    False,
        },
    ]
    alerts = [models.Alert(**a, user_id=user.id) for a in alert_data]
    db.session.add_all(alerts)
    db.session.commit()
    print(f"  + Seeded {len(alerts)} alerts")

def seed_system_config(db, user):
    existing = db.session.query(models.SystemConfig).filter(
        models.SystemConfig.user_id == user.id
    ).first()
    if not existing:
        config = models.SystemConfig(
            user_id=user.id,
            battery_capacity_ah=200,
            battery_voltage=12,
            num_solar_panels=4,
            panel_wattage=300,
            inverter_capacity=3000,
            installation_date="2023-01-15",
            latitude=-1.2921,
            longitude=36.8219,
            preferred_language="en",
            alert_sms=False,
            alert_email=True,
            alert_whatsapp=False,
            voice_enabled=True,
            font_size="normal",
            high_contrast=False,
            dark_mode=False,
        )
        db.session.add(config)
        db.session.commit()
        print(f"  + Seeded system config")
    else:
        print(f"  ~ Config already exists, skipping")

# ── Main ───────────────────────────────────────────────────────────────────────

def main():
    with flask_app.app_context():
        try:
            print("\n🌱  SolarSense AI — database seeder\n")

            print("── Users ──────────────────────────────────────────")
            users = seed_users(db)

            for user in users:
                print(f"\n── Seeding data for: {user.email} ──────────────")
                seed_battery_readings(db, user)
                seed_energy_usage(db, user)
                seed_predictions(db, user)
                seed_alerts(db, user)
                seed_system_config(db, user)

            print("\n✅  Done!\n")
            print("┌─────────────────────────────────────────────────┐")
            print("│              LOGIN CREDENTIALS                  │")
            print("├──────────────────────────────┬──────────────────┤")
            print("│ Email                        │ Password         │")
            print("├──────────────────────────────┼──────────────────┤")
            for u in USERS:
                role_tag = f"[{u['role'].upper()}]"
                print(f"│ {u['email']:<28} │ {u['password']:<16} │  {role_tag}")
            print("└──────────────────────────────┴──────────────────┘\n")

        except Exception as e:
            print(f"\n❌ Error: {e}\n")
            raise

if __name__ == "__main__":
    main()
