from __future__ import annotations

import json
from pathlib import Path

from fastapi import APIRouter

router = APIRouter()
EXAMPLES = Path(__file__).resolve().parents[5] / "examples" / "example_schema_samples.json"


@router.get("/examples")
def list_examples() -> dict:
    return {"examples": json.loads(EXAMPLES.read_text(encoding="utf-8"))}
