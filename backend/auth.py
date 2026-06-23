from datetime import datetime, timedelta, timezone
from functools import wraps

import bcrypt
import models
from flask import jsonify, request
from jose import JWTError, jwt

SECRET_KEY = "solarsense-super-secret-key-change-in-production-2024"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

ROUNDS = 12


def _password_bytes(password: str) -> bytes:
    b = password.encode("utf-8")
    # bcrypt has a 72-byte input limit; truncate to avoid runtime errors
    if len(b) > 72:
        return b[:72]
    return b


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(_password_bytes(plain_password), hashed_password.encode("utf-8"))


def hash_password(password: str) -> str:
    return bcrypt.hashpw(_password_bytes(password), bcrypt.gensalt(rounds=ROUNDS)).decode("utf-8")


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    to_encode["exp"] = expire
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user_id():
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    if not token:
        return None
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return int(payload.get("sub"))
    except JWTError:
        return None

def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        user_id = get_current_user_id()
        if not user_id:
            return jsonify({"detail": "Not authenticated"}), 401
        return f(*args, **kwargs)
    return decorated

def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        user_id = get_current_user_id()
        if not user_id:
            return jsonify({"detail": "Not authenticated"}), 401
        user = models.User.query.get(user_id)
        if not user or user.role != "admin":
            return jsonify({"detail": "Admin access required"}), 403
        return f(*args, **kwargs)
    return decorated