from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import require_recruiter
from ..models import Company, User
from ..schemas import CompanyCreate, CompanyOut, CompanyUpdate

router = APIRouter(prefix="/companies", tags=["companies"])


@router.get("", response_model=list[CompanyOut])
def list_companies(db: Session = Depends(get_db)):
    return db.scalars(select(Company).order_by(Company.name)).all()


@router.get("/mine", response_model=list[CompanyOut])
def my_companies(user: User = Depends(require_recruiter), db: Session = Depends(get_db)):
    return db.scalars(select(Company).where(Company.owner_id == user.id)).all()


@router.get("/{company_id}", response_model=CompanyOut)
def get_company(company_id: int, db: Session = Depends(get_db)):
    company = db.get(Company, company_id)
    if not company:
        raise HTTPException(404, "Company not found")
    return company


@router.post("", response_model=CompanyOut, status_code=201)
def create_company(data: CompanyCreate, user: User = Depends(require_recruiter), db: Session = Depends(get_db)):
    company = Company(**data.model_dump(), owner_id=user.id)
    db.add(company)
    db.commit()
    db.refresh(company)
    return company


@router.put("/{company_id}", response_model=CompanyOut)
def update_company(
    company_id: int, data: CompanyUpdate, user: User = Depends(require_recruiter), db: Session = Depends(get_db)
):
    company = db.get(Company, company_id)
    if not company:
        raise HTTPException(404, "Company not found")
    if company.owner_id != user.id:
        raise HTTPException(403, "You don't own this company")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(company, key, value)
    db.commit()
    db.refresh(company)
    return company


@router.delete("/{company_id}", status_code=204)
def delete_company(company_id: int, user: User = Depends(require_recruiter), db: Session = Depends(get_db)):
    company = db.get(Company, company_id)
    if not company:
        raise HTTPException(404, "Company not found")
    if company.owner_id != user.id:
        raise HTTPException(403, "You don't own this company")
    db.delete(company)
    db.commit()
