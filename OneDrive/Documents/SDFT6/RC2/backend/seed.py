"""
Populates the database with a demo staff account and a couple of sample
applicants/applications so graders (or you) have something to look at
immediately after setup.

Run with:  python seed.py
"""
from datetime import date

from app import create_app
from app.extensions import db
from app.models import User, Application

app = create_app()

with app.app_context():
    db.create_all()

    if not User.query.filter_by(email="staff@refugeconnect.org").first():
        staff = User(full_name="Amina Yusuf", email="staff@refugeconnect.org", role="staff")
        staff.set_password("StaffPass123")
        db.session.add(staff)

    if not User.query.filter_by(email="demo@applicant.org").first():
        applicant = User(full_name="Jean-Paul Kanyamibwa", email="demo@applicant.org", role="applicant",
                          phone_number="+254700000000")
        applicant.set_password("DemoPass123")
        db.session.add(applicant)
        db.session.flush()  # get applicant.id before commit

        db.session.add(Application(
            user_id=applicant.id,
            application_type="New Registration",
            office_location="Kakuma Reception Center",
            preferred_date=date(2026, 9, 5),
            preferred_time="10:00",
            phone_number="+254700000000",
            status="pending",
        ))
        db.session.add(Application(
            user_id=applicant.id,
            application_type="RSD Interview",
            office_location="Nairobi Service Center",
            preferred_date=date(2026, 9, 12),
            preferred_time="14:30",
            phone_number="+254700000000",
            status="approved",
        ))

    db.session.commit()
    print("Seed complete.")
    print("  Staff login:     staff@refugeconnect.org / StaffPass123")
    print("  Applicant login: demo@applicant.org / DemoPass123")
