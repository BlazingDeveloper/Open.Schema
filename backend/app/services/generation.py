from __future__ import annotations

import json
import logging
import os
import tempfile
from typing import Any, Dict, Union

import pandas as pd

from openschema.pipeline import run_pipeline_from_schema

from .job_manager import InMemoryJobManager, JobStatus

log = logging.getLogger(__name__)
PREVIEW_ROWS = 10


def run_job(jobs: InMemoryJobManager, job_id: str, schema: Dict[str, Any], rows: int, seed: Union[int, str]) -> None:
    """Generate one dataset and record the outcome on the job."""
    jobs.update(job_id, status=JobStatus.RUNNING)
    out = os.path.join(tempfile.mkdtemp(prefix="openschema_"), "data.csv")
    try:
        res = run_pipeline_from_schema(schema, seed=seed, target_rows=rows, out_csv=out, force=True)
        if not res.get("ok"):
            jobs.update(job_id, status=JobStatus.FAILED, error=str(res.get("error")))
            return
        preview = pd.read_csv(out, nrows=PREVIEW_ROWS)
        jobs.update(
            job_id,
            status=JobStatus.SUCCESS,
            csv_path=out,
            fingerprint=res["fingerprint"],
            result={
                "rows": int(res["generation_report"]["rows_generated"]),
                "valid": bool(res["validation"]["ok"]),
                "realism": round(float(res["realism"]["realism_score"]), 3),
                "columns": list(preview.columns),
                "preview": json.loads(preview.to_json(orient="values")),
            },
        )
    except Exception:
        log.exception("Job %s failed", job_id)
        jobs.update(job_id, status=JobStatus.FAILED, error="Generation failed. See the server log.")
