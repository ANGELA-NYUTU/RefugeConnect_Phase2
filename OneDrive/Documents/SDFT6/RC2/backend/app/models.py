from datetime import datetime, timezone
from app.extensions import db, bcrypt


def utcnow():
    return datetime.now(timezone.utc)


class User(db.Model):
    """
    A registered user of RefugeConnect.

    role:
      - "applicant"  -> a refugee / asylum seeker / migrant submitting applications
      - "staff"      -> service center staff who manage the application pipeline
    """
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(150), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    phone_number = db.Column(db.String(30), nullable=True)
    role = db.Column(db.String(20), nullable=False, default="applicant")
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)

    applications = db.relationship(
        "Application",
        backref="applicant",
        lazy="dynamic",
        cascade="all, delete-orphan",
        foreign_keys="Application.user_id",
    )

    def set_password(self, raw_password):
        self.password_hash = bcrypt.generate_password_hash(raw_password).decode("utf-8")

    def check_password(self, raw_password):
        return bcrypt.check_password_hash(self.password_hash, raw_password)

    @property
    def is_staff(self):
        return self.role == "staff"

    def to_dict(self):
        return {
            "id": self.id,
            "full_name": self.full_name,
            "email": self.email,
            "phone_number": self.phone_number,
            "role": self.role,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "application_count": self.applications.count(),
        }


APPLICATION_TYPES = [
    "New Registration",
    "RSD Interview",
    "Refugee ID Application",
    "Refugee ID & Mandate Collection",
    "Other Protection Services",
]

APPLICATION_STATUSES = ["pending", "approved", "rejected", "completed"]


class Application(db.Model):
    """
    A single service application / appointment request submitted by an
    applicant and tracked through to resolution by service center staff.
    """
    __tablename__ = "applications"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    application_type = db.Column(db.String(80), nullable=False)
    office_location = db.Column(db.String(200), nullable=False)
    preferred_date = db.Column(db.Date, nullable=True)
    preferred_time = db.Column(db.String(20), nullable=True)
    phone_number = db.Column(db.String(30), nullable=True)

    status = db.Column(db.String(20), nullable=False, default="pending")
    staff_notes = db.Column(db.Text, nullable=True)

    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    def to_dict(self, include_applicant=False):
        data = {
            "id": self.id,
            "user_id": self.user_id,
            "application_type": self.application_type,
            "office_location": self.office_location,
            "preferred_date": self.preferred_date.isoformat() if self.preferred_date else None,
            "preferred_time": self.preferred_time,
            "phone_number": self.phone_number,
            "status": self.status,
            "staff_notes": self.staff_notes,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_applicant and self.applicant:
            data["applicant_name"] = self.applicant.full_name
            data["applicant_email"] = self.applicant.email
        return data
