"""RightsGuard - week 1 thin slice.
Paste contract text in -> clauses with category, risk, explanation, exact quote out.
Run:  uvicorn main:app --reload
"""

import json
import os
import re
from io import BytesIO
from typing import Literal

from anthropic import Anthropic
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pypdf import PdfReader

load_dotenv()
client = Anthropic()  # reads ANTHROPIC_API_KEY
MODEL = os.getenv("MODEL", "claude-sonnet-5-5")

app = FastAPI(title="RightsGuard")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"]
)

# Start with a short list. Later, align these with your chosen CUAD categories.
CATEGORIES = [
    "non-compete",
    "non-solicitation",
    "confidentiality-scope",
    "term-and-renewal",
    "termination",
    "penalties-and-fees",
    "ip-assignment",
    "governing-law",
    "arbitration",
    "work-authorization",
    "other",
]

SYSTEM_PROMPT = f"""You are a contract-review assistant for people who may not read
legal English well. You are NOT a lawyer and do not give legal advice.

Find the clauses in the agreement that matter most to the signer. For each, return:
- "quote": the EXACT words copied from the agreement (no edits, no paraphrase)
- "category": one of {CATEGORIES}
- "risk": "low", "medium", or "high" for the signer
- "explanation": 1-3 plain sentences saying what it means for the signer,
  written in {{language}}

Rules:
- The quote must appear verbatim in the agreement text.
- Do not invent clauses that are not in the text.
- If unsure how risky something is, say so in the explanation.
- Respond with ONLY a JSON array. No markdown fences, no extra text."""


class AnalyzeRequest(BaseModel):
    text: str
    language: str = "English"


class TranslateRequest(BaseModel):
    text: str
    language: str


class ChatRequest(BaseModel):
    question: str
    language: str = "English"


class Clause(BaseModel):
    quote: str
    category: Literal[
        "non-compete",
        "non-solicitation",
        "confidentiality-scope",
        "term-and-renewal",
        "termination",
        "penalties-and-fees",
        "ip-assignment",
        "governing-law",
        "arbitration",
        "work-authorization",
        "other",
    ]
    risk: Literal["low", "medium", "high"]
    explanation: str
    quote_verified: bool


class Source(BaseModel):
    title: str
    url: str
    date: str | None = None


class ChatResponse(BaseModel):
    answer: str
    sources: list[Source]
    confident: bool


def normalize(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip().lower()


def model_json(system: str, user: str, max_tokens: int = 4000):
    msg = client.messages.create(
        model=MODEL,
        max_tokens=max_tokens,
        system=system,
        messages=[{"role": "user", "content": user}],
    )
    raw = "".join(b.text for b in msg.content if b.type == "text")
    raw = re.sub(r"^```(?:json)?|```$", "", raw.strip(), flags=re.MULTILINE).strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        raise HTTPException(502, "Model did not return valid JSON. Try again.")


@app.post("/analyze")
def analyze(req: AnalyzeRequest):
    if len(req.text.strip()) < 50:
        raise HTTPException(400, "Paste more of the agreement text.")

    clauses = model_json(SYSTEM_PROMPT.replace("{language}", req.language), req.text)
    if not isinstance(clauses, list):
        raise HTTPException(502, "Model returned an invalid clause list.")

    # Basic citation check: does the quote really appear in the document?
    doc = normalize(req.text)
    for c in clauses:
        if not isinstance(c, dict):
            raise HTTPException(502, "Model returned an invalid clause.")
        c["quote_verified"] = normalize(c.get("quote", "")) in doc

    try:
        clauses = [Clause.model_validate(c).model_dump() for c in clauses]
    except Exception as exc:
        raise HTTPException(
            502, "Model returned a clause with an invalid format."
        ) from exc

    order = {"high": 0, "medium": 1, "low": 2}
    clauses.sort(key=lambda c: order.get(c.get("risk"), 3))
    return {"clauses": clauses}


@app.post("/translate")
def translate(req: TranslateRequest):
    if not req.text.strip():
        raise HTTPException(400, "Text is required.")
    result = model_json(
        "Translate the user's text into the requested language. Return only JSON "
        'with one string field: {"translation": "..."}. Preserve the meaning and '
        "do not add commentary.",
        json.dumps({"text": req.text, "language": req.language}),
        max_tokens=4000,
    )
    if not isinstance(result, dict) or not isinstance(result.get("translation"), str):
        raise HTTPException(502, "Model returned an invalid translation.")
    return {"translation": result["translation"]}


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    if not req.question.strip():
        raise HTTPException(400, "Question is required.")
    result = model_json(
        """You answer questions about immigration and workplace rights.
You are not a lawyer. Answer in the requested language.
Return only JSON with this exact shape:
{"answer": "...", "sources": [{"title": "...", "url": "...", "date": "..."}], "confident": true}
Use only official or recognized legal-aid sources. Do not invent citations. If you
cannot support the answer with a reliable source, return confident false and an
empty sources array, and say that you are not sure. The date may be null when it
is unavailable.""",
        json.dumps({"question": req.question, "language": req.language}),
        max_tokens=2500,
    )
    try:
        return ChatResponse.model_validate(result)
    except Exception as exc:
        raise HTTPException(502, "Model returned an invalid chat response.") from exc


@app.post("/extract")
async def extract(file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        raise HTTPException(400, "Upload a PDF file.")
    try:
        reader = PdfReader(BytesIO(await file.read()))
        text = "\n".join(page.extract_text() or "" for page in reader.pages).strip()
    except Exception as exc:
        raise HTTPException(400, "Could not read the PDF.") from exc
    if not text:
        raise HTTPException(422, "The PDF contains no extractable text.")
    return {"text": text}


@app.get("/health")
def health():
    return {"ok": True}
