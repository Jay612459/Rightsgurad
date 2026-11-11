# RightsGuard

An AI assistant that helps people understand agreements (NDAs, leases, job offers) and know their rights, in their own language.

> Not legal advice. This tool explains documents. It does not replace a licensed attorney or legal aid organization.

## What it does
- Upload or paste an agreement and choose a language
- Highlights the key clauses (non-competes, auto-renewals, penalties, and more), ranked by risk
- Explains each clause in plain language and links it to the exact original text
- Planned: rights Q&A on immigration rules, answered only from cited official sources, with an "I'm not sure" option that points to legal aid

## Project structure
```
rightsguard/
  backend/    FastAPI server: clause analysis with an LLM (Python)
  frontend/   React + Vite web app (JavaScript)
  eval/       Test set, rights questions, and rater notes for the research paper
```

## How it works
User -> Front end (React) -> Back end (FastAPI) -> AI model
The back end returns JSON like this for each clause, and the front end displays it:
```
{ "quote": "exact words from the document",
  "category": "non-compete",
  "risk": "high",
  "explanation": "plain-language meaning for the signer",
  "quote_verified": true }
```
If this format changes, update `frontend/src/demo.js` and tell the front end owner.

## Run the back end
```
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # then add your API key to .env
uvicorn main:app --reload
```
The server runs at http://localhost:8000. Check it at http://localhost:8000/health.

## Run the front end
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Needs Node 18 or newer.

### Demo mode
The page starts in Demo mode, with a sample NDA and made-up results, so it works without the back end. To use the real back end, start it first, then untick the Demo mode box on the page.

## Team workflow
- One branch per task: `git checkout -b yourname-task`, then open a pull request
- Run `git pull` before you start work each day
- Only edit your own folder: frontend, backend, or eval
- Never commit `.env` or API keys (`.gitignore` blocks `.env`)
- Use public or made-up documents only. No real personal data

## Roles
| Area | Owner |
|---|---|
| Front end | Jay Nayani |
| Back end | Manan Patel |
| Evaluation and paper | Erwan Georges Alexis Doussin |

## Scope (7 weeks)
- Must have: paste or upload, 2 to 3 languages, clause highlighting, explanations, citations
- Should have: rights Q&A with retrieval over official sources (for example F-1 student work rules)
- Nice to have: PDF and photo input, voice, negotiation practice

## Research question
Does grounding answers in cited sources, and letting the AI say "I'm not sure," make legal explanations more accurate and safer across languages? We compare (A) a plain LLM, (B) analyze in English then translate, and (C) grounded with citations, verification, and abstention.

## Safety and ethics
- Not legal advice, with a disclaimer on every screen
- Rights answers come only from cited official sources and show the source date
- No storing uploaded documents by default
- The system does not predict case outcomes and points users to licensed attorneys or legal aid