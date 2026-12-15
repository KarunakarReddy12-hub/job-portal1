from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import require_recruiter, require_seeker
from ..models import Application, Job, User
from ..schemas import ApplicationCreate, ApplicationOut, ApplicationStatusUpdate

router = APIRouter(tags=["applications"])


@router.post("/jobs/{job_id}/apply", response_model=ApplicationOut, status_code=201)
def apply(job_id: int, data: ApplicationCreate, user: User = Depends(require_seeker), db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job or not job.is_active:
        raise HTTPException(404, "This job is no longer accepting applications")
    application = Application(job_id=job_id, applicant_id=user.id, **data.model_dump())
    db.add(application)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "You've already applied to this job")
    db.refresh(application)
    return application


@router.get("/applications/mine", response_model=list[ApplicationOut])
def my_applications(user: User = Depends(require_seeker), db: Session = Depends(get_db)):
    stmt = select(Application).where(Application.applicant_id == user.id).order_by(Application.created_at.desc())
    return db.scalars(stmt).all()


@router.delete("/applications/{application_id}", status_code=204)
def withdraw(application_id: int, user: User = Depends(require_seeker), db: Session = Depends(get_db)):
    application = db.get(Application, application_id)
    if not application or application.applicant_id != user.id:
        raise HTTPException(404, "Application not found")
    db.delete(application)
    db.commit()


@router.get("/jobs/{job_id}/applications", response_model=list[ApplicationOut])
def job_applications(job_id: int, user: User = Depends(require_recruiter), db: Session = Depends(get_db)):
    job = db.get(Job, job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    if job.company.owner_id != user.id:
        raise HTTPException(403, "You don't own this job")
    stmt = select(Application).where(Application.job_id == job_id).order_by(Application.created_at.desc())
    return db.scalars(stmt).all()


@router.patch("/applications/{application_id}/status", response_model=ApplicationOut)
def update_status(
    application_id: int,
    data: ApplicationStatusUpdate,
    user: User = Depends(require_recruiter),
    db: Session = Depends(get_db),
):
    application = db.get(Application, application_id)
    if not application:
        raise HTTPException(404, "Application not found")
    if application.job.company.owner_id != user.id:
        raise HTTPException(403, "You don't own this job")
    application.status = data.status
    db.commit()
    db.refresh(application)
    return application
