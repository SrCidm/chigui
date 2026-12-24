import base64
import binascii
import logging
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.core.config import settings
from app.core.limits import Limiter
from app.core.security import get_current_user
from app.services.gemini import stream_reply

router = APIRouter()
log = logging.getLogger(__name__)
limiter = Limiter(settings.RATE_LIMIT_PER_MINUTE, settings.RATE_LIMIT_PER_DAY)


class Turn(BaseModel):
    role: Literal["user", "assistant"]
    text: str = Field(max_length=1200)


class ChatRequest(BaseModel):
    text: str = Field(min_length=1, max_length=1200)
    history: list[Turn] = Field(default=[], max_length=12)
    level: Literal["beginner", "intermediate", "advanced"] = "beginner"
    dialect: Literal["spain", "latam"] = "spain"
    language: Literal["Spanish", "English", "French", "German", "Italian", "Portuguese", "Russian", "Arabic", "Chinese", "Japanese", "Korean"] = "English"
    facts: str = Field(default="", max_length=1500)
    image: str | None = Field(default=None, max_length=2_800_000)  # about 2 MB of JPEG


def decode_image(data: str) -> bytes:
    try:
        raw = base64.b64decode(data.split(",", 1)[-1], validate=True)
    except (binascii.Error, ValueError):
        raise HTTPException(422, "That image can't be read.") from None
    if not raw.startswith(b"\xff\xd8\xff"):
        raise HTTPException(422, "Send the image as JPEG.")
    return raw


@router.post("/chat/stream")
async def chat_stream(req: ChatRequest, user: dict = Depends(get_current_user)):
    """Streams plain text. The first piece is fetched before answering, so a dead model gives a 502 instead of an empty 200."""
    image = decode_image(req.image) if req.image else None
    if not limiter.allow(user["uid"]):
        raise HTTPException(429, "Too many questions. Wait a minute.")
    pieces = stream_reply(req.text, [t.model_dump() for t in req.history], req.level, req.dialect, req.language, req.facts, image)
    try:
        first = await anext(pieces)
    except Exception as e:  # StopAsyncIteration included: an empty answer is a failure too
        log.error("model failed: %s", type(e).__name__)
        raise HTTPException(502, "The model didn't answer.") from None

    async def body():
        yield first
        try:
            async for p in pieces:
                yield p
        except Exception as e:
            log.error("stream cut: %s", type(e).__name__)

    return StreamingResponse(body(), media_type="text/plain; charset=utf-8", headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"})


# --- Chigui 1 compatibility -------------------------------------------------
# The web published before Chigui 2 still calls POST /api/chat and expects {"reply": ...}.
# Delete this block once the new web is live.
OLD_IMAGE_MAX = 7_100_000  # the old web lets through files of 5 MB, which grow by a third in base64


def image_type(raw: bytes) -> str | None:
    """Looks at the bytes: the old web sends any file as it is, and names can lie."""
    if raw.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if raw.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
        return "image/webp"
    if raw[4:8] == b"ftyp" and raw[8:12] in (b"heic", b"heix", b"mif1"):
        return "image/heic"
    return None


def decode_old_image(data: str) -> tuple[bytes, str]:
    if len(data) > OLD_IMAGE_MAX:
        raise HTTPException(413, "That photo is too big. The limit is 5 MB.")
    try:
        raw = base64.b64decode(data.split(",", 1)[-1], validate=True)
    except (binascii.Error, ValueError):
        raise HTTPException(422, "That image can't be read.") from None
    mime = image_type(raw)
    if not mime:
        raise HTTPException(422, "Use a JPEG, PNG, WebP or HEIC photo.")
    return raw, mime


def old_photo(messages: list["OldMessage"]) -> tuple[bytes | None, str]:
    """The photo just sent, or the latest one in the conversation, so a follow-up question still sees it."""
    if messages[-1].image:
        return decode_old_image(messages[-1].image)
    for m in reversed(messages[-11:-1]):
        if m.image:
            try:
                return decode_old_image(m.image)
            except HTTPException:
                break  # a bad photo from before must not block a new question
    return None, "image/jpeg"


class OldMessage(BaseModel):
    role: str
    text: str = ""
    image: str | None = None


class OldRequest(BaseModel):
    messages: list[OldMessage] = Field(min_length=1)
    level: str = "beginner"


@router.post("/chat", deprecated=True)
async def old_chat(req: OldRequest, user: dict = Depends(get_current_user)):
    last = req.messages[-1]
    image, mime = old_photo(req.messages)
    if not limiter.allow(user["uid"]):
        raise HTTPException(429, "Too many questions. Wait a minute.")
    history = [{"role": "user" if m.role == "user" else "assistant", "text": m.text[:1200]} for m in req.messages[-11:-1] if m.text.strip()]
    level = req.level if req.level in ("beginner", "intermediate", "advanced") else "beginner"
    text = last.text.strip()[:1200] or "What is in this photo?"
    try:
        reply = "".join([p async for p in stream_reply(text, history, level, "spain", "English", "", image, mime)])
    except Exception as e:
        log.error("model failed: %s", type(e).__name__)
        raise HTTPException(502, "The model didn't answer.") from None
    if not reply.strip():
        raise HTTPException(502, "The model didn't answer.")
    return {"reply": reply.replace("» ", "")}
