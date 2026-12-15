"""Optional demo data: python seed.py"""
from app.database import Base, SessionLocal, engine
from app.models import Company, Job, JobType, Role, User
from app.security import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()

if db.query(User).count():
    print("Database already has data, skipping.")
else:
    recruiter = User(name="Asha Rao", email="recruiter@demo.com", hashed_password=hash_password("password123"), role=Role.recruiter)
    seeker = User(name="Ravi Kumar", email="seeker@demo.com", hashed_password=hash_password("password123"), role=Role.job_seeker)
    db.add_all([recruiter, seeker])
    db.flush()
    acme = Company(name="Northwind Labs", description="Product engineering studio.", website="https://example.com", location="Hyderabad", owner_id=recruiter.id)
    db.add(acme)
    db.flush()
    db.add_all([
        Job(title="Backend Engineer (FastAPI)", description="Build and scale REST APIs.\nPython, SQL, Docker.", location="Hyderabad", job_type=JobType.full_time, salary_min=900000, salary_max=1800000, company_id=acme.id),
        Job(title="React Developer", description="Own our web frontend.\nReact, TypeScript.", location="Remote", job_type=JobType.remote, salary_min=800000, salary_max=1600000, company_id=acme.id),
        Job(title="Data Intern", description="Support analytics projects.", location="Bengaluru", job_type=JobType.internship, salary_min=20000, salary_max=30000, company_id=acme.id),
    ])
    db.commit()
    print("Seeded. Logins: recruiter@demo.com / seeker@demo.com  (password: password123)")
