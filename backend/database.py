from pathlib import Path

from flask import Flask
from flask_sqlalchemy import SQLAlchemy

BASE_DIR = Path(__file__).resolve().parent

db = SQLAlchemy()

def init_db(app):
    app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{BASE_DIR / 'solarsense.db'}"
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    db.init_app(app)
    with app.app_context():
        db.create_all()
        with db.engine.connect() as conn:
            for col in ['reset_token', 'reset_token_expires']:
                try:
                    conn.execute(db.text(f'ALTER TABLE users ADD COLUMN {col} TEXT'))
                except Exception:
                    pass
                try:
                    conn.commit()
                except Exception:
                    pass