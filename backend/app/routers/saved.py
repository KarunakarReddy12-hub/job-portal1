from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import require_seeker
from ..models import Job, SavedJob, User
from ..schemas import JobOut

router = APIRouter(prefix="/saved", tags=["saved jobs"])


@router.get("", response_model=list[JobOut])
def list_saved(user: User = Depends(require_seeker), db: Session = Depends(get_db)):
    stmt = select(Job).join(SavedJob).where(SavedJob.user_id == user.id).order_by(SavedJob.created_at.desc())
    return db.scalars(stmt).all()


@router.get("/ids", response_model=list[int])
def saved_ids(user: User = Depends(require_seeker), db: Session = Depends(get_db)):
    return list(db.scalars(select(SavedJob.job_id).where(SavedJob.user_id == user.id)))


@router.post("/{job_id}", status_code=204)
def save_job(job_id: int, user: User = Depends(require_seeker), db: Session = Depends(get_db)):
    if not db.get(Job, job_id):
        raise HTTPException(404, "Job not found")
    exists = db.scalar(select(SavedJob).where(SavedJob.user_id == user.id, SavedJob.job_id == job_id))
    if not exists:
        db.add(SavedJob(user_id=user.id, job_id=job_id))
        db.commit()


@router.delete("/{job_id}", status_code=204)
def unsave_job(job_id: int, user: User = Depends(require_seeker), db: Session = Depends(get_db)):
    row = db.scalar(select(SavedJob).where(SavedJob.user_id == user.id, SavedJob.job_id == job_id))
    if row:
        db.delete(row)
        db.commit()
