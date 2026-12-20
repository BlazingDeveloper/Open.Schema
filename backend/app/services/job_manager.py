from __future__ import annotations

import os
import shutil
import threading
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional


class JobStatus:
    PENDING = "PENDING"
    RUNNING = "RUNNING"
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"


@dataclass
class Job:
    id: str
    name: str
    params: Dict[str, Any] = field(default_factory=dict)
    status: str = JobStatus.PENDING
    result: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    fingerprint: Optional[str] = None
    csv_path: Optional[str] = None

    def public(self) -> Dict[str, Any]:
        """Everything except the server's file path."""
        return {k: v for k, v in self.__dict__.items() if k != "csv_path"}


class InMemoryJobManager:
    """Keeps the most recent jobs. They are lost when the server restarts."""

    _shared: Optional["InMemoryJobManager"] = None

    @classmethod
    def shared(cls) -> "InMemoryJobManager":
        if cls._shared is None:
            cls._shared = cls()
        return cls._shared

    def __init__(self, max_jobs: int = 50) -> None:
        self._jobs: Dict[str, Job] = {}
        self._max_jobs = max_jobs
        self._lock = threading.Lock()

    def create_job(self, job_id: str, name: str, params: Dict[str, Any]) -> None:
        with self._lock:
            self._jobs[job_id] = Job(id=job_id, name=name, params=params)
            finished = [j for j in self._jobs.values() if j.status in {JobStatus.SUCCESS, JobStatus.FAILED}]
            for old in finished[: max(0, len(self._jobs) - self._max_jobs)]:
                del self._jobs[old.id]
                if old.csv_path:
                    shutil.rmtree(os.path.dirname(old.csv_path), ignore_errors=True)

    def update(self, job_id: str, **changes: Any) -> None:
        with self._lock:
            job = self._jobs.get(job_id)
            if job:
                for key, value in changes.items():
                    setattr(job, key, value)

    def get_job(self, job_id: str) -> Optional[Job]:
        return self._jobs.get(job_id)

    def list_jobs(self) -> List[Dict[str, Any]]:
        with self._lock:
            return [j.public() for j in reversed(list(self._jobs.values()))]
