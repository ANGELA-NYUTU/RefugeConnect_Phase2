from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt

from app.extensions import db
from app.models import User
from app.utils import paginate_query, role_required

users_bp = Blueprint("users", __name__, url_prefix="/api/users")


@users_bp.get("")
@role_required("staff")
def list_users():
    """Staff-only: paginated, searchable list of registered applicants/staff."""
    query = User.query.order_by(User.created_at.desc())

    search = request.args.get("q", "").strip()
    if search:
        like = f"%{search}%"
        query = query.filter(db.or_(User.full_name.ilike(like), User.email.ilike(like)))

    role_filter = request.args.get("role")
    if role_filter in ("applicant", "staff"):
        query = query.filter(User.role == role_filter)

    items, meta = paginate_query(query)
    return jsonify({"users": [u.to_dict() for u in items], "meta": meta}), 200


@users_bp.get("/<int:user_id>")
@jwt_required()
def get_user(user_id):
    claims = get_jwt()
    if claims.get("role") != "staff" and str(user_id) != str(get_jwt_identity()):
        return jsonify({"error": "You do not have access to this profile."}), 403

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found."}), 404
    return jsonify({"user": user.to_dict()}), 200


@users_bp.put("/<int:user_id>")
@users_bp.patch("/<int:user_id>")
@jwt_required()
def update_user(user_id):
    """
    A user may update their own name/phone number.
    Staff may additionally promote/demote a role (applicant <-> staff).
    """
    claims = get_jwt()
    is_staff = claims.get("role") == "staff"
    if not is_staff and str(user_id) != str(get_jwt_identity()):
        return jsonify({"error": "You can only update your own profile."}), 403

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found."}), 404

    data = request.get_json(silent=True) or {}
    if "full_name" in data and data["full_name"].strip():
        user.full_name = data["full_name"].strip()
    if "phone_number" in data:
        user.phone_number = data["phone_number"]
    if is_staff and "role" in data and data["role"] in ("applicant", "staff"):
        user.role = data["role"]

    db.session.commit()
    return jsonify({"user": user.to_dict()}), 200


@users_bp.delete("/<int:user_id>")
@jwt_required()
def delete_user(user_id):
    """A user may delete their own account; staff may delete any account."""
    claims = get_jwt()
    is_staff = claims.get("role") == "staff"
    if not is_staff and str(user_id) != str(get_jwt_identity()):
        return jsonify({"error": "You can only delete your own account."}), 403

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found."}), 404

    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "User deleted."}), 200
