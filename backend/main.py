"""RightsGuard - week 1 thin slice.
Paste contract text in -> clauses with category, risk, explanation, exact quote out.
Run:  uvicorn main:app --reload
"""
import json
import os
import re

from anthropic import Anthropic
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()
client = Anthropic()  # reads ANTHROPIC_API_KEY
MODEL = os.getenv("MODEL", "claude-sonnet-5-5")

app = FastAPI(title="RightsGuard")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"]
)

# Start with a short list. Later, align these with your chosen CUAD categories.
CATEGORIES = [
    "non-compete", "non-solicitation", "confidentiality-scope", "term-and-renewal",
    "termination", "penalties-and-fees", "ip-assignment", "governing-law",
    "arbitration", "work-authorization", "other",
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


def normalize(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip().lower()


@app.post("/analyze")
def analyze(req: AnalyzeRequest):
    if len(req.text.strip()) < 50:
        raise HTTPException(400, "Paste more of the agreement text.")

    msg = client.messages.create(
        model=MODEL,
        max_tokens=4000,
        system=SYSTEM_PROMPT.replace("{language}", req.language),
        messages=[{"role": "user", "content": req.text}],
    )
    raw = "".join(b.text for b in msg.content if b.type == "text")
    raw = re.sub(r"^```(?:json)?|```$", "", raw.strip(), flags=re.M).strip()

    try:
        clauses = json.loads(raw)
    except json.JSONDecodeError:
        raise HTTPException(502, "Model did not return valid JSON. Try again.")

    # Basic citation check: does the quote really appear in the document?
    doc = normalize(req.text)
    for c in clauses:
        c["quote_verified"] = normalize(c.get("quote", "")) in doc

    order = {"high": 0, "medium": 1, "low": 2}
    clauses.sort(key=lambda c: order.get(c.get("risk"), 3))
    return {"clauses": clauses}


@app.get("/health")
def health():
    return {"ok": True}
