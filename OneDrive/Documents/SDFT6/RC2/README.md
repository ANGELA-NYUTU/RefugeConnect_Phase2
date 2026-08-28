# RefugeConnect — Phase 2

RefugeConnect is a full-stack productivity application built for refugees, asylum
seekers, and migrants ("applicants") to submit and track service applications, and
for service center staff to manage the entire application pipeline from one
dashboard.

Phase 1 was a static React frontend with no backend or persistence. Phase 2 adds a
Flask + PostgreSQL API, JWT authentication, ownership-based access control, and full
CRUD on two relational resources: **Users** and **Applications**.

---

## Table of Contents
- [Tech Stack](#tech-stack)
- [Data Model](#data-model)
- [Core Functionality](#core-functionality)
- [Project Structure](#project-structure)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Demo Accounts](#demo-accounts)
- [API Reference](#api-reference)
- [Testing](#testing)
- [Deployment Notes](#deployment-notes)

---

## Tech Stack

**Backend**
- Flask 3 (application factory pattern, blueprints)
- PostgreSQL + SQLAlchemy (Flask-SQLAlchemy) + Flask-Migrate
- Flask-JWT-Extended for authentication (access tokens + server-side logout blocklist)
- Flask-Bcrypt for password hashing
- Flask-CORS

**Frontend**
- React 19 + Vite
- React Router 7
- Axios (with a request interceptor that attaches the JWT, and a response
  interceptor that clears local auth state on 401)
- React Context for auth state (`AuthContext`)
- Vitest + React Testing Library
- Custom CSS design system (no UI framework) in navy `#0033A0` + orange `#FF6A1A`

---

## Data Model

Two relational resources, connected by a one-to-many foreign key:

```
users                          applications
--------------------           --------------------------------
id (PK)                        id (PK)
full_name                      user_id (FK -> users.id)
email (unique)                 application_type
password_hash                  office_location
phone_number                   preferred_date
role  (applicant | staff)      preferred_time
created_at                     phone_number
                                status (pending|approved|rejected|completed)
                                staff_notes
                                created_at
                                updated_at
```

One user has many applications (`users.applications`, cascade delete).

---

## Core Functionality

**Applicants**
- Sign up / log in / log out (JWT-based)
- Submit a new application (registration, RSD interview, ID application, etc.)
- View their own submitted applications and full history, paginated
- Edit or withdraw an application **while it is still "pending"**
- See staff notes and status updates on their applications

**Service Center Staff**
- View every application across all applicants, paginated, searchable by
  applicant name/email/office, and filterable by status
- Update an application's status and add staff notes
- Delete any application record
- View all registered users, search by name/email
- Promote/demote a user's role (applicant ⇄ staff) or delete an account

**Access control**
- Every write endpoint requires a valid JWT.
- Applicants can only ever read/write their **own** user profile and applications.
- Staff-only endpoints are protected by a `role_required("staff")` decorator that
  reads the `role` claim embedded in the JWT at login time.
- List endpoints (`/api/applications`, `/api/users`) support `?page=` and
  `?per_page=` query parameters and return pagination metadata.

---

## Project Structure

```
RefugeConnect-Phase2/
├── backend/
│   ├── app/
│   │   ├── __init__.py        # application factory
│   │   ├── config.py
│   │   ├── extensions.py      # db, migrate, bcrypt, jwt, cors singletons
│   │   ├── models.py          # User, Application
│   │   ├── utils.py           # pagination + role_required decorator
│   │   ├── auth/routes.py     # /api/auth/*
│   │   ├── applications/routes.py  # /api/applications/*
│   │   └── users/routes.py    # /api/users/*
│   ├── run.py
│   ├── seed.py
│   ├── requirements.txt
│   ├── .env.example
│   └── .gitignore
└── frontend/
    ├── src/
    │   ├── components/        # Navbar, Footer, ApplicationForm, Pagination, etc.
    │   ├── context/AuthContext.jsx
    │   ├── pages/              # Home, Login, Signup, Dashboard, AdminDashboard, Location, FAQ
    │   ├── services/api.js     # axios instance + all API calls
    │   └── test/                # Vitest + Testing Library specs
    ├── index.html
    ├── package.json
    └── .env.example
```

---

## Backend Setup

Requires Python 3.11+ and a running PostgreSQL instance.

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# edit .env — set DATABASE_URL, SECRET_KEY, JWT_SECRET_KEY

# create the database (adjust to your Postgres setup)
createdb refugeconnect

# initialize the schema
flask db init
flask db migrate -m "initial schema"
flask db upgrade

# optional: seed a demo staff account + demo applicant with sample data
python seed.py

# run the API
python run.py
```

The API runs at `http://localhost:5000`. Health check: `GET /api/health`.

---

## Frontend Setup

Requires Node.js 18+.

```bash
cd frontend
npm install

cp .env.example .env
# VITE_API_URL defaults to http://localhost:5000/api

npm run dev
```

The app runs at `http://localhost:8000` (see `vite.config.js`).

---

## Demo Accounts

After running `python seed.py`:

| Role      | Email                       | Password       |
|-----------|------------------------------|-----------------|
| Staff     | staff@refugeconnect.org      | StaffPass123    |
| Applicant | demo@applicant.org           | DemoPass123     |

---

## API Reference

All routes are prefixed with `/api`. Protected routes require
`Authorization: Bearer <token>`.

| Method | Route                        | Access              | Description |
|--------|-------------------------------|----------------------|-------------|
| POST   | `/auth/signup`                | Public               | Create an applicant account |
| POST   | `/auth/login`                 | Public               | Log in, receive a JWT |
| POST   | `/auth/logout`                | Authenticated        | Revoke the current token |
| GET    | `/auth/me`                    | Authenticated        | Current user's profile |
| GET    | `/applications?page=&per_page=&status=&q=` | Authenticated | Own applications (applicant) or all (staff, filterable) |
| POST   | `/applications`               | Authenticated        | Submit a new application |
| GET    | `/applications/<id>`          | Owner or staff        | Fetch one application |
| PATCH  | `/applications/<id>`          | Owner (if pending) or staff | Update an application |
| DELETE | `/applications/<id>`          | Owner (if pending) or staff | Delete/withdraw an application |
| GET    | `/applications/meta`          | Public               | Valid application types & statuses |
| GET    | `/users?page=&per_page=&q=&role=` | Staff             | List all users |
| GET    | `/users/<id>`                 | Self or staff          | Fetch one user |
| PATCH  | `/users/<id>`                 | Self or staff          | Update profile / role (staff only for role) |
| DELETE | `/users/<id>`                 | Self or staff          | Delete an account |

---

## Testing

```bash
cd frontend
npm test
```

Covers the FAQ page, the shared `ApplicationForm` (create + edit modes), and the
Login page.

---

## Deployment Notes

- Backend: deploy to Render/Railway with a managed PostgreSQL add-on; set the same
  environment variables from `.env.example` in your host's dashboard.
- Frontend: deploy to Netlify/Vercel; set `VITE_API_URL` to your deployed backend's
  `/api` URL.
- Remember to add your deployed frontend origin to `CORS_ORIGINS` on the backend.

Deployment links (fill in once deployed):
- Backend: _TBD_
- Frontend: _TBD_
