
from pathlib import Path
from uuid import uuid4

import fitz
from fastapi import APIRouter, File, HTTPException, UploadFile

router = APIRouter(prefix="/api/resumes", tags=["Resumes"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


@router.post("/upload")
async def upload_resume(file: UploadFile = File(...)):
    if not file.filename or Path(file.filename).suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF file."
        )

    content = await file.read()

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="PDF must be 5 MB or smaller."
        )

    if not content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid PDF."
        )

    saved_path = UPLOAD_DIR / f"{uuid4().hex}.pdf"

    try:
        with fitz.open(stream=content, filetype="pdf") as pdf:
            extracted_text = "\n".join(
                page.get_text() for page in pdf
            )

        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found. Please use a text-based PDF."
            )

        saved_path.write_bytes(content)

        return {
            "message": "Resume uploaded successfully!",
            "file_name": Path(file.filename).name,
            "extracted_text": extracted_text,
            "character_count": len(extracted_text),
        }

    except HTTPException:
        raise
    except Exception as error:
        saved_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=400,
            detail="Could not read this PDF. Please try another PDF."
        ) from error
    finally:
        await file.close()
