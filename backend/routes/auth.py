from flask import Blueprint, request, session, jsonify
import bcrypt
from database import execute_query, execute_query_one

bp = Blueprint("auth", __name__)


@bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({"error": "Username and password required"}), 400

    if len(username) < 3 or len(password) < 6:
        return jsonify(
            {"error": "Username must be at least 3 chars, password 6 chars"}
        ), 400

    existing = execute_query_one(
        "SELECT id FROM users WHERE username = %s", (username,)
    )

    if existing:
        return jsonify({"error": "Username already exists"}), 409

    password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode(
        "utf-8"
    )

    execute_query(
        "INSERT INTO users (username, password_hash) VALUES (%s, %s)",
        (username, password_hash),
        fetch=False,
    )

    return jsonify({"message": "User created successfully"}), 201


@bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({"error": "Username and password required"}), 400

    user = execute_query_one(
        "SELECT id, username, password_hash FROM users WHERE username = %s", (username,)
    )

    if not user:
        return jsonify({"error": "Invalid credentials"}), 401

    if not bcrypt.checkpw(
        password.encode("utf-8"), user["password_hash"].encode("utf-8")
    ):
        return jsonify({"error": "Invalid credentials"}), 401

    session["user_id"] = user["id"]
    session["username"] = user["username"]

    return jsonify({"user": {"id": user["id"], "username": user["username"]}})


@bp.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Logged out successfully"})


@bp.route("/me", methods=["GET"])
def me():
    if "user_id" not in session:
        return jsonify({"error": "Not authenticated"}), 401

    return jsonify(
        {"user": {"id": session["user_id"], "username": session["username"]}}
    )
