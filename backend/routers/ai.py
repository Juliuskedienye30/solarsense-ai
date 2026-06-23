from flask import Blueprint, jsonify, request
import requests
import os

bp = Blueprint("ai", __name__)

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
DEFAULT_MODEL = "llama-3.3-70b-versatile"


@bp.route("/api/ai/chat", methods=["POST"])
def chat():
    if not GROQ_API_KEY:
        return jsonify({"error": "AI service is not configured on the server.", "status": 503}), 503

    payload = request.get_json(silent=True) or {}
    messages = payload.get("messages", [])
    model = payload.get("model") or DEFAULT_MODEL

    try:
        resp = requests.post(
            GROQ_URL,
            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": model,
                "messages": messages,
                "max_tokens": 1024,
            },
            timeout=30,
        )
        resp.raise_for_status()
        data = resp.json()
        return jsonify(data)
    except requests.exceptions.HTTPError as exc:
        status = exc.response.status_code if exc.response else 502
        try:
            err_body = exc.response.json()
            err_msg = err_body.get("error", {}).get("message", str(exc))
        except Exception:
            err_msg = str(exc)
        return jsonify({"error": err_msg, "status": status}), status
    except requests.exceptions.ConnectionError:
        return jsonify({"error": "Cannot reach AI service. Check your network connection.", "status": 502}), 502
    except Exception as exc:
        return jsonify({"error": str(exc)}), 502
