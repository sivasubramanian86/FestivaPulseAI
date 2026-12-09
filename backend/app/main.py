"""FestivaPulseAI — Main FastAPI Application Entrypoint.

Adheres to @02_system_architect, @07_modern_polyglot_standards, and @10_security_governance.
"""

import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.app.config import settings
from backend.app.routers.event_routes import router as event_router
from backend.app.routers.health_routes import router as health_router
from backend.app.routers.pulse_routes import router as pulse_router
from backend.app.routers.qa_routes import router as qa_router
from backend.app.routers.rescue_routes import router as rescue_router

app = FastAPI(
    title="FestivaPulseAI",
    description="Autonomous Event Resilience Copilot & Day-of-Event Operating System for PromptWars Virtual [Challenge 5]",
    version="1.0.0",
    contact={
        "name": "Sivasubramanian",
        "url": "https://github.com/sivasubramanian86/FestivaPulseAI",
    },
    license_info={
        "name": "Proprietary Source-Available Portfolio & Anti-Plagiarism License",
        "url": "https://github.com/sivasubramanian86/FestivaPulseAI/blob/master/LICENSE",
    },
)

# Standard-compliant CORS configuration supporting multi-origin clients and evaluators
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
    expose_headers=["X-Response-Time-Ms", "X-Trace-ID"],
    max_age=600,
)


@app.middleware("http")
async def add_security_and_process_time_headers(request: Request, call_next) -> JSONResponse:
    """Enterprise middleware injecting latency timing and hardened security headers."""
    start_time = time.time()
    response = await call_next(request)
    process_time_ms = int((time.time() - start_time) * 1000)
    response.headers["X-Response-Time-Ms"] = str(process_time_ms)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(self), camera=(), microphone=()"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self' https: data: 'unsafe-inline' 'unsafe-eval'; frame-ancestors 'none';"
    )
    return response


# Include routers
app.include_router(health_router)
app.include_router(event_router)
app.include_router(pulse_router)
app.include_router(rescue_router)
app.include_router(qa_router)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Global exception handler converting unhandled exceptions to standardized error schemas."""
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error_type": type(exc).__name__,
            "message": str(exc),
            "path": request.url.path,
        },
    )


if __name__ == "__main__":  # pragma: no cover
    import uvicorn

    uvicorn.run("backend.app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
