"""CWLnext FastAPI entrypoint."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .routers import cases, escalations, health, reference, reporting, reviews, users

app = FastAPI(
    title="CWLnext API",
    version="0.1.0",
    description="Credit Watchlist workflow — three-tier internal banking app.",
    docs_url="/api/v1/docs",
    openapi_url="/api/v1/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.api_cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api/v1")
app.include_router(cases.router, prefix="/api/v1")
app.include_router(reviews.router, prefix="/api/v1")
app.include_router(escalations.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")
app.include_router(reference.router, prefix="/api/v1")
app.include_router(reporting.router, prefix="/api/v1")
