"""
Centralised Flask extension instances.

Kept in their own module (rather than inside __init__.py) so that
models.py and the blueprint route modules can import `db`, `bcrypt`,
etc. without triggering circular imports with the app factory.
"""
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager
from flask_cors import CORS

db = SQLAlchemy()
migrate = Migrate()
bcrypt = Bcrypt()
jwt = JWTManager()
cors = CORS()
