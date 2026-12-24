from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import chat
from app.core.config import settings

PROD = settings.APP_ENV == "production"
app = FastAPI(title="Chigui API", version="2.0.0", docs_url=None if PROD else "/docs", redoc_url=None, openapi_url=None if PROD else "/openapi.json")
app.add_middleware(CORSMiddleware, allow_origins=settings.ALLOWED_ORIGINS, allow_methods=["GET", "POST"], allow_headers=["Authorization", "Content-Type"], max_age=86400)
app.include_router(chat.router, prefix="/api", tags=["Chat"])


@app.get("/health")
async def health():
    return {"status": "ok"}
