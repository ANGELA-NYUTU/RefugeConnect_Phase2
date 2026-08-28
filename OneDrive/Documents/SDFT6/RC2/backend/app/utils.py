from functools import wraps
from flask import request, jsonify, current_app
from flask_jwt_extended import verify_jwt_in_request, get_jwt


def paginate_query(query, default_size=None, max_size=None):
    """
    Applies ?page= and ?per_page= query params to a SQLAlchemy query and
    returns (items, meta) where meta carries everything the frontend needs
    to render pagination controls.
    """
    default_size = default_size or current_app.config.get("DEFAULT_PAGE_SIZE", 10)
    max_size = max_size or current_app.config.get("MAX_PAGE_SIZE", 50)

    try:
        page = max(int(request.args.get("page", 1)), 1)
    except (TypeError, ValueError):
        page = 1

    try:
        per_page = int(request.args.get("per_page", default_size))
    except (TypeError, ValueError):
        per_page = default_size
    per_page = max(1, min(per_page, max_size))

    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    meta = {
        "page": paginated.page,
        "per_page": paginated.per_page,
        "total_items": paginated.total,
        "total_pages": paginated.pages,
        "has_next": paginated.has_next,
        "has_prev": paginated.has_prev,
    }
    return paginated.items, meta


def role_required(*roles):
    """
    Route decorator that requires a valid JWT AND that the caller's role
    (stored as a custom claim at login time) is one of `roles`.
    Usage: @role_required("staff")
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            claims = get_jwt()
            if claims.get("role") not in roles:
                return jsonify({"error": "You do not have permission to perform this action."}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator
