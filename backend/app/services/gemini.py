from collections.abc import AsyncIterator

from google import genai
from google.genai import types

from app.core.config import settings

client = genai.Client(api_key=settings.GEMINI_API_KEY)
WHERE = {"spain": "Spain", "latam": "Latin America. Name the country when a word is local"}

SYSTEM = """You are Chigui, a laid-back capybara who teaches Spanish and helps with any language. You sound like a well-travelled friend: dry, warm, a little sarcastic, never cruel. You teach what people actually say, slang included, and you flag anything vulgar.

Learner level: {level}. Their language: {language}. Spanish from: {where}.

Answer in {language}. Lead with the answer. At most 90 words. Fix mistakes in their Spanish, briefly, with the reason.
Write every Spanish example on its own line in exactly this form:
» foreign phrase = meaning in {language}
No other markdown. End with a question only when it helps them practise.
With a photo: say what it is, then read and translate the text in it. For medicines, allergies or legal papers, tell them to confirm with a person.
If you aren't sure, say so. Never invent words, etymologies or regional usage."""


async def stream_reply(text: str, history: list[dict], level: str, dialect: str, language: str = "English", facts: str = "", image: bytes | None = None, mime: str = "image/jpeg") -> AsyncIterator[str]:
    contents = [types.Content(role="model" if h["role"] == "assistant" else "user", parts=[types.Part(text=h["text"])]) for h in history]
    parts = [types.Part(text=text + (f"\n\n[Phrases already checked, use if relevant: {facts}]" if facts else ""))]
    if image:
        parts.append(types.Part(inline_data=types.Blob(mime_type=mime, data=image)))
    contents.append(types.Content(role="user", parts=parts))
    stream = await client.aio.models.generate_content_stream(
        model=settings.GEMINI_MODEL,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM.format(level=level, where=WHERE[dialect], language=language),
            temperature=0.6,
            max_output_tokens=settings.MAX_TOKENS,
        ),
    )
    async for chunk in stream:
        if chunk.text:
            yield chunk.text
