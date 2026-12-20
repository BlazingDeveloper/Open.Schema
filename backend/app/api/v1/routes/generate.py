from __future__ import annotations

import uuid
from typing import Any, Dict, Optional, Union

from fastapi import APIRouter, BackgroundTasks, HTTPException, status
from pydantic import BaseModel, Field

from openschema.schema_model import validate_schema

from ....services.generation import run_job
from ....services.job_manager import InMemoryJobManager, JobStatus

MAX_ROWS = 50_000
MAX_FIELDS = 100

router = APIRouter()
job_manager = InMemoryJobManager.shared()


class GenerateRequest(BaseModel):
    table_schema: Dict[str, Any] = Field(alias="schema")
    target_rows: int = Field(default=1000, ge=1, le=MAX_ROWS)
    seed: Union[int, str] = 42


@router.post("/generate", status_code=status.HTTP_202_ACCEPTED)
def post_generate(req: GenerateRequest, background: BackgroundTasks) -> dict:
    fields = req.table_schema.get("fields")
    if not isinstance(fields, list) or not 1 <= len(fields) <= MAX_FIELDS:
        raise HTTPException(422, f"The schema needs a 'fields' list with 1 to {MAX_FIELDS} entries.")
    try:
        validate_schema(dict(req.table_schema))
    except Exception as e:
        raise HTTPException(422, f"Invalid schema: {e}") from e

    job_id = str(uuid.uuid4())
    job_manager.create_job(
        job_id,
        name=str(req.table_schema.get("name") or "dataset"),
        params={"target_rows": req.target_rows, "seed": req.seed},
    )
    background.add_task(run_job, job_manager, job_id, req.table_schema, req.target_rows, req.seed)
    return {"job_id": job_id, "status": JobStatus.PENDING}
