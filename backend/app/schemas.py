from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from .models import ApplicationStatus, JobType, Role


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---- users / auth ----
class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    role: Role


class UserOut(ORM):
    id: int
    name: str
    email: EmailStr
    role: Role


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---- companies ----
class CompanyCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    description: str | None = None
    website: str | None = None
    location: str | None = None


class CompanyUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    website: str | None = None
    location: str | None = None


class CompanyOut(ORM):
    id: int
    name: str
    description: str | None
    website: str | None
    location: str | None
    owner_id: int


# ---- jobs ----
class JobCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)
    location: str
    job_type: JobType = JobType.full_time
    salary_min: int | None = Field(default=None, ge=0)
    salary_max: int | None = Field(default=None, ge=0)
    company_id: int


class JobUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    location: str | None = None
    job_type: JobType | None = None
    salary_min: int | None = Field(default=None, ge=0)
    salary_max: int | None = Field(default=None, ge=0)
    is_active: bool | None = None


class JobOut(ORM):
    id: int
    title: str
    description: str
    location: str
    job_type: JobType
    salary_min: int | None
    salary_max: int | None
    is_active: bool
    company_id: int
    created_at: datetime
    company: CompanyOut


class JobStats(JobOut):
    applications_count: int = 0


class JobList(BaseModel):
    total: int
    items: list[JobOut]


# ---- applications ----
class ApplicationCreate(BaseModel):
    cover_letter: str | None = None
    resume_url: str | None = None


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus


class ApplicationOut(ORM):
    id: int
    job_id: int
    applicant_id: int
    cover_letter: str | None
    resume_url: str | None
    status: ApplicationStatus
    created_at: datetime
    job: JobOut
    applicant: UserOut
