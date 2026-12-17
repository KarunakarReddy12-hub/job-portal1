import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from ..deps import require_seeker
from ..models import User

UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED = {".pdf", ".doc", ".docx"}
MAX_BYTES = 5 * 1024 * 1024

router = APIRouter(prefix="/uploads", tags=["uploads"])


@router.post("/resume")
async def upload_resume(file: UploadFile = File(...), user: User = Depends(require_seeker)):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED:
        raise HTTPException(422, "Upload a PDF, DOC or DOCX file")
    data = await file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Resume must be 5 MB or smaller")
    if not data:
        raise HTTPException(422, "The file is empty")
    name = f"{uuid.uuid4().hex}{ext}"
    (UPLOAD_DIR / name).write_bytes(data)
    return {"url": f"/files/{name}"}
