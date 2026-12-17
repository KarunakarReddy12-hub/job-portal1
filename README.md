# Openings – Job Portal

Full-stack job portal: **React (Vite)** frontend, **FastAPI** backend, **SQLAlchemy** models on SQL (SQLite by default; Postgres/MySQL via `DATABASE_URL`).

## Features
- JWT authentication, bcrypt password hashing
- Role-based access control: `job_seeker` and `recruiter`
- Recruiters: tabbed dashboard to manage companies, post / edit / close / delete jobs, see applicant counts, review resumes and move applicants through a pipeline
- Job seekers: search, filter and sort jobs, save jobs for later, apply with a **resume file upload** (PDF/DOC/DOCX, 5 MB) or link, track application progress, withdraw
- Public company pages listing their open roles
- Ownership checks: a recruiter can only manage their own companies, jobs and applicants
- Minimal responsive UI with light and dark mode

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
| GET | `/jobs?q=&location=&job_type=&sort=&skip=&limit=` | public |
| GET | `/jobs/{id}` | public |
| POST / PUT / DELETE | `/jobs`, `/jobs/{id}` | recruiter (owner) |
| GET | `/jobs/mine` | recruiter |
| GET / POST | `/companies`, `/companies/mine` | public list / recruiter |
| PUT / DELETE | `/companies/{id}` | recruiter (owner) |
| POST | `/jobs/{id}/apply` | job seeker |
| POST | `/uploads/resume` | job seeker |
| GET / POST / DELETE | `/saved`, `/saved/ids`, `/saved/{job_id}` | job seeker |
| GET / DELETE | `/applications/mine`, `/applications/{id}` | job seeker |
| GET | `/jobs/{id}/applications` | recruiter (owner) |
| PATCH | `/applications/{id}/status` | recruiter (owner) |

## Data model
`User (role)` 1—N `Company` 1—N `Job` 1—N `Application` N—1 `User`; `SavedJob` links users to bookmarked jobs. Applications and saves are unique per (job, user).

## Ideas to extend
Alembic migrations, refresh tokens, cloud storage for resumes (S3), email notifications, Docker Compose with Postgres.
