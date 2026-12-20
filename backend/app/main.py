from __future__ import annotations

from fastapi import FastAPI

from .api.v1.routes.examples import router as examples_router
from .api.v1.routes.generate import router as generate_router
from .api.v1.routes.health import router as health_router
from .api.v1.routes.jobs import router as jobs_router


def create_app() -> FastAPI:
    app = FastAPI(title="OpenSchema API", version="0.2.0")
    for router in (health_router, examples_router, generate_router, jobs_router):
        app.include_router(router, prefix="/v1")
    return app


app = create_app()
