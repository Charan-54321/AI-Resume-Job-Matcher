
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services.matcher import match_resume

router = APIRouter(prefix="/api/jobs", tags=["Job Matching"])


class MatchRequest(BaseModel):
    resume_text: str = Field(min_length=1)
    job_description: str = Field(min_length=1)


@router.post("/match")
def match_job(request: MatchRequest):
    try:
        return match_resume(
            resume_text=request.resume_text,
            job_description=request.job_description,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error
