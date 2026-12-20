from __future__ import annotations

import os

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from openschema.schema_model import to_snake_case

from ....services.job_manager import InMemoryJobManager

router = APIRouter()
job_manager = InMemoryJobManager.shared()


@router.get("/jobs")
def list_jobs() -> dict:
    return {"jobs": job_manager.list_jobs()}


@router.get("/jobs/{job_id}")
def get_job(job_id: str) -> dict:
    job = job_manager.get_job(job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    return job.public()


@router.get("/jobs/{job_id}/csv")
def download_csv(job_id: str) -> FileResponse:
    job = job_manager.get_job(job_id)
    if not job or not job.csv_path or not os.path.exists(job.csv_path):
        raise HTTPException(404, "No CSV for this job")
    return FileResponse(job.csv_path, media_type="text/csv", filename=f"{to_snake_case(job.name) or 'dataset'}.csv")
