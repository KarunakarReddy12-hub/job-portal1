from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..deps import require_recruiter
from ..models import Application, Company, Job, JobType, User
from ..schemas import JobCreate, JobList, JobOut, JobStats, JobUpdate

router = APIRouter(prefix="/jobs", tags=["jobs"])


def _owned_job(db: Session, job_id: int, user: User) -> Job:
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    if job.company.owner_id != user.id:
        raise HTTPException(403, "You don't own this job")
    return job


@router.get("", response_model=JobList)
def list_jobs(
    q: str | None = None,
    location: str | None = None,
    job_type: JobType | None = None,
    company_id: int | None = None,
    sort: Literal["newest", "salary"] = "newest",
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    stmt = select(Job).where(Job.is_active.is_(True))
    if q:
        like = f"%{q}%"
        stmt = stmt.join(Company).where(or_(Job.title.ilike(like), Job.description.ilike(like), Company.name.ilike(like)))
    if location:
        stmt = stmt.where(Job.location.ilike(f"%{location}%"))
    if job_type:
        stmt = stmt.where(Job.job_type == job_type)
    if company_id:
        stmt = stmt.where(Job.company_id == company_id)
    total = db.scalar(select(func.count()).select_from(stmt.subquery()))
    order = (
        [Job.salary_max.desc().nulls_last(), Job.created_at.desc()] if sort == "salary" else [Job.created_at.desc()]
    )
    items = db.scalars(stmt.options(joinedload(Job.company)).order_by(*order).offset(skip).limit(limit)).unique().all()
    return {"total": total, "items": items}


@router.get("/mine", response_model=list[JobStats])
def my_jobs(user: User = Depends(require_recruiter), db: Session = Depends(get_db)):
    stmt = select(Job).join(Company).where(Company.owner_id == user.id).order_by(Job.created_at.desc())
    jobs = db.scalars(stmt).all()
    counts = dict(db.execute(select(Application.job_id, func.count()).group_by(Application.job_id)).all())
    return [JobStats(**JobOut.model_validate(j).model_dump(), applications_count=counts.get(j.id, 0)) for j in jobs]


@router.get("/{job_id}", response_model=JobOut)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    return job


@router.post("", response_model=JobOut, status_code=201)
def create_job(data: JobCreate, user: User = Depends(require_recruiter), db: Session = Depends(get_db)):
    company = db.get(Company, data.company_id)
    if not company or company.owner_id != user.id:
        raise HTTPException(403, "Choose one of your own companies")
    if data.salary_min and data.salary_max and data.salary_min > data.salary_max:
        raise HTTPException(422, "Minimum salary can't exceed maximum salary")
    job = Job(**data.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.put("/{job_id}", response_model=JobOut)
def update_job(job_id: int, data: JobUpdate, user: User = Depends(require_recruiter), db: Session = Depends(get_db)):
    job = _owned_job(db, job_id, user)
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(job, key, value)
    db.commit()
    db.refresh(job)
    return job


@router.delete("/{job_id}", status_code=204)
def delete_job(job_id: int, user: User = Depends(require_recruiter), db: Session = Depends(get_db)):
    job = _owned_job(db, job_id, user)
    db.delete(job)
    db.commit()
