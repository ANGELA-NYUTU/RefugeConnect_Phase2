from datetime import datetime

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt

from app.extensions import db
from app.models import Application, User, APPLICATION_TYPES, APPLICATION_STATUSES
from app.utils import paginate_query

applications_bp = Blueprint("applications", __name__, url_prefix="/api/applications")


def _parse_date(value):
    if not value:
        return None
    try:
        return datetime.strptime(value, "%Y-%m-%d").date()
    except ValueError:
        return None


def _current_user():
    return User.query.get(get_jwt_identity())


@applications_bp.get("")
@jwt_required()
def list_applications():
    """
    Applicants only ever see their own applications.
    Staff see everything, and can optionally filter by ?status= or ?q=
    (matches applicant name/email or office location).
    Supports ?page= & ?per_page= pagination.
    """
    claims = get_jwt()
    query = Application.query.order_by(Application.created_at.desc())

    if claims.get("role") == "staff":
        status = request.args.get("status")
        if status and status in APPLICATION_STATUSES:
            query = query.filter(Application.status == status)

        search = request.args.get("q", "").strip()
        if search:
            like = f"%{search}%"
            query = query.join(User).filter(
                db.or_(
                    User.full_name.ilike(like),
                    User.email.ilike(like),
                    Application.office_location.ilike(like),
                )
            )
    else:
        query = query.filter(Application.user_id == get_jwt_identity())

    items, meta = paginate_query(query)
    include_applicant = claims.get("role") == "staff"
    return jsonify({
        "applications": [a.to_dict(include_applicant=include_applicant) for a in items],
        "meta": meta,
    }), 200


@applications_bp.post("")
@jwt_required()
def create_application():
    data = request.get_json(silent=True) or {}

    application_type = data.get("application_type", "").strip()
    office_location = data.get("office_location", "").strip()

    errors = {}
    if application_type not in APPLICATION_TYPES:
        errors["application_type"] = f"Must be one of: {', '.join(APPLICATION_TYPES)}"
    if not office_location:
        errors["office_location"] = "Office location is required."
    if errors:
        return jsonify({"error": "Validation failed", "details": errors}), 400

    application = Application(
        user_id=get_jwt_identity(),
        application_type=application_type,
        office_location=office_location,
        preferred_date=_parse_date(data.get("preferred_date")),
        preferred_time=(data.get("preferred_time") or "").strip() or None,
        phone_number=(data.get("phone_number") or "").strip() or None,
        status="pending",
    )
    db.session.add(application)
    db.session.commit()
    return jsonify({"application": application.to_dict()}), 201


def _get_owned_or_staff_application(application_id):
    """
    Returns (application, error_response). error_response is None on success.
    Enforces: staff can touch anything; applicants only their own records.
    """
    application = Application.query.get(application_id)
    if not application:
        return None, (jsonify({"error": "Application not found."}), 404)

    claims = get_jwt()
    if claims.get("role") != "staff" and str(application.user_id) != str(get_jwt_identity()):
        return None, (jsonify({"error": "You do not have access to this application."}), 403)

    return application, None


@applications_bp.get("/<int:application_id>")
@jwt_required()
def get_application(application_id):
    application, error = _get_owned_or_staff_application(application_id)
    if error:
        return error
    claims = get_jwt()
    return jsonify({"application": application.to_dict(include_applicant=claims.get("role") == "staff")}), 200


@applications_bp.put("/<int:application_id>")
@applications_bp.patch("/<int:application_id>")
@jwt_required()
def update_application(application_id):
    """
    Applicants may edit their own application's details ONLY while it is
    still "pending" (so a case already being worked on can't be changed
    out from under staff).
    Staff may update any application, including status and staff_notes.
    """
    application, error = _get_owned_or_staff_application(application_id)
    if error:
        return error

    claims = get_jwt()
    is_staff = claims.get("role") == "staff"
    data = request.get_json(silent=True) or {}

    if not is_staff:
        if application.status != "pending":
            return jsonify({"error": "This application is already being processed and can no longer be edited."}), 409

        if "application_type" in data:
            if data["application_type"] not in APPLICATION_TYPES:
                return jsonify({"error": "Invalid application_type."}), 400
            application.application_type = data["application_type"]
        if "office_location" in data:
            application.office_location = data["office_location"].strip()
        if "preferred_date" in data:
            application.preferred_date = _parse_date(data["preferred_date"])
        if "preferred_time" in data:
            application.preferred_time = data["preferred_time"]
        if "phone_number" in data:
            application.phone_number = data["phone_number"]
    else:
        if "status" in data:
            if data["status"] not in APPLICATION_STATUSES:
                return jsonify({"error": f"status must be one of {APPLICATION_STATUSES}"}), 400
            application.status = data["status"]
        if "staff_notes" in data:
            application.staff_notes = data["staff_notes"]
        if "application_type" in data and data["application_type"] in APPLICATION_TYPES:
            application.application_type = data["application_type"]
        if "office_location" in data:
            application.office_location = data["office_location"].strip()
        if "preferred_date" in data:
            application.preferred_date = _parse_date(data["preferred_date"])
        if "preferred_time" in data:
            application.preferred_time = data["preferred_time"]

    db.session.commit()
    return jsonify({"application": application.to_dict(include_applicant=is_staff)}), 200


@applications_bp.delete("/<int:application_id>")
@jwt_required()
def delete_application(application_id):
    application, error = _get_owned_or_staff_application(application_id)
    if error:
        return error

    claims = get_jwt()
    if claims.get("role") != "staff" and application.status != "pending":
        return jsonify({"error": "This application is already being processed and can no longer be withdrawn."}), 409

    db.session.delete(application)
    db.session.commit()
    return jsonify({"message": "Application deleted."}), 200


@applications_bp.get("/meta")
def application_meta():
    """Small helper endpoint so the frontend never has to hardcode the
    dropdown options — it just fetches them once on load."""
    return jsonify({"types": APPLICATION_TYPES, "statuses": APPLICATION_STATUSES}), 200
