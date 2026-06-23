from flask import Blueprint, request, jsonify
from datetime import datetime, timedelta, timezone
from database import db
from auth import hash_password, verify_password, create_access_token, get_current_user_id
import models
import secrets

bp = Blueprint('auth', __name__)

@bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    if not data or not data.get("email") or not data.get("password"):
        return jsonify({"detail": "Email and password required"}), 400
    
    existing = models.User.query.filter_by(email=data["email"]).first()
    if existing:
        return jsonify({"detail": "Email already registered"}), 400
    
    user = models.User(
        email=data["email"],
        full_name=data.get("full_name"),
        hashed_password=hash_password(data["password"]),
        role="user"
    )
    db.session.add(user)
    db.session.commit()
    
    return jsonify({
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "created_date": user.created_date.isoformat()
    }), 201

@bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    user = models.User.query.filter_by(email=data.get("email")).first()
    if not user or not verify_password(data.get("password", ""), user.hashed_password):
        return jsonify({"detail": "Invalid email or password"}), 401
    
    token = create_access_token({"sub": str(user.id), "role": user.role})
    return jsonify({"access_token": token, "token_type": "bearer"})

@bp.route("/me", methods=["GET"])
def get_me():
    user_id = get_current_user_id()
    if not user_id:
        return jsonify({"detail": "Not authenticated"}), 401
    
    user = models.User.query.get(user_id)
    if not user:
        return jsonify({"detail": "User not found"}), 404
    
    return jsonify({
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "created_date": user.created_date.isoformat()
    })

@bp.route("/forgot-password", methods=["POST"])
def forgot_password():
    data = request.get_json()
    email = data.get("email")
    user = models.User.query.filter_by(email=email).first()
    if user:
        token = secrets.token_urlsafe(32)
        user.reset_token = token
        user.reset_token_expires = datetime.now(timezone.utc) + timedelta(hours=1)
        db.session.commit()
    return jsonify({"detail": "If an account exists with that email, you'll receive a password reset link shortly."})

@bp.route("/reset-password", methods=["POST"])
def reset_password():
    data = request.get_json()
    token = data.get("token")
    new_password = data.get("new_password")
    if not token or not new_password:
        return jsonify({"detail": "Token and new password required"}), 400
    
    user = models.User.query.filter_by(reset_token=token).first()
    if not user or not user.reset_token_expires or user.reset_token_expires < datetime.now(timezone.utc):
        return jsonify({"detail": "Invalid or expired reset token"}), 400
    
    user.hashed_password = hash_password(new_password)
    user.reset_token = None
    user.reset_token_expires = None
    db.session.commit()
    return jsonify({"detail": "Password reset successfully"})

@bp.route("/me", methods=["PATCH"])
def update_me():
    user_id = get_current_user_id()
    if not user_id:
        return jsonify({"detail": "Not authenticated"}), 401
    
    user = models.User.query.get(user_id)
    if not user:
        return jsonify({"detail": "User not found"}), 404
    
    data = request.get_json()
    if "full_name" in data:
        user.full_name = data["full_name"]
    if "email" in data:
        return jsonify({"detail": "Email cannot be changed"}), 400
    
    db.session.commit()
    return jsonify({
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "created_date": user.created_date.isoformat()
    })