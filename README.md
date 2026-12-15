# Openings – Job Portal

Full-stack job portal: **React (Vite)** frontend, **FastAPI** backend, **SQLAlchemy** models on SQL (SQLite by default; Postgres/MySQL via `DATABASE_URL`).

## Features
- JWT authentication, bcrypt password hashing
- Role-based access control: `job_seeker` and `recruiter`
- Recruiters: create companies, post / close / delete jobs, review applicants and update their status
- Job seekers: search and filter jobs, apply with resume link and cover letter, track or withdraw applications
- Ownership checks: a recruiter can only manage their own companies, jobs and applicants

## Run it

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # set SECRET_KEY to a long random value
python seed.py                # optional demo data
uvicorn app.main:app --reload
```
API: http://localhost:8000 · Interactive docs: http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
App: http://localhost:5173

Demo logins after seeding (password `password123`): `recruiter@demo.com`, `seeker@demo.com`.

### Tests
```bash
cd backend && pip install pytest && pytest
```

## API overview
| Method | Path | Access |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | public |
| GET | `/auth/me` | any logged-in user |
| GET | `/jobs?q=&location=&job_type=&skip=&limit=` | public |
| GET | `/jobs/{id}` | public |
| POST / PUT / DELETE | `/jobs`, `/jobs/{id}` | recruiter (owner) |
| GET | `/jobs/mine` | recruiter |
| GET / POST | `/companies`, `/companies/mine` | public list / recruiter |
| PUT / DELETE | `/companies/{id}` | recruiter (owner) |
| POST | `/jobs/{id}/apply` | job seeker |
| GET / DELETE | `/applications/mine`, `/applications/{id}` | job seeker |
| GET | `/jobs/{id}/applications` | recruiter (owner) |
| PATCH | `/applications/{id}/status` | recruiter (owner) |

## Data model
`User (role)` 1—N `Company` 1—N `Job` 1—N `Application` N—1 `User`. Applications are unique per (job, applicant).

## Ideas to extend
Alembic migrations, refresh tokens, resume file upload (S3), email notifications, saved jobs, Docker Compose with Postgres.
