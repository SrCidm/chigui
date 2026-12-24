from fastapi import Depends, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth

from app.core.firebase import firebase_app

bearer = HTTPBearer()


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer)) -> dict:
    """Checks the Firebase ID token. Runs in a thread because the SDK blocks."""
    try:
        return await run_in_threadpool(auth.verify_id_token, credentials.credentials, app=firebase_app)
    except Exception:
        raise HTTPException(status_code=401, detail="Sign in again.") from None
