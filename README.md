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
  backend/    FastAPI server: Gemini-powered clause analysis and translation (Python)
  frontend/   React + Vite web app (JavaScript)
  eval/       Evaluation materials and rater notes for the research paper
```

## How it works
User -> Front end (React) -> Back end (FastAPI) -> AI model
The `/analyze` endpoint returns JSON like this for each clause, and the front end displays it:
```
{ "quote": "exact words from the document",
  "category": "non-compete",
  "risk": "high",
  "explanation": "plain-language meaning for the signer",
  "quote_verified": true }
```
The frontend also calls `/translate` with `{ "text", "language" }` and expects
`{ "translation": "..." }`. `/chat` accepts `{ "question", "language" }` and optionally
`"document_text"`; it returns `{ "answer", "sources": [{ "title", "url", "date" }], "confident": true|false }`.
When `document_text` is present, chat chunks the text, retrieves relevant passages locally, and gives
only those passages to Gemini. The backend validates citation IDs and adds page/section/line locators
from the document. It does not store the submitted text. If no document text is sent, `/chat` retains
the reviewed-official-source behavior described below.

The current frontend has the document text in `App.jsx`, but it calls chat with only `{ question, language }`.
To connect document Q&A without changing the backend, update `frontend/src/api.js` so
`chat(question, language, documentText)` includes `document_text`; pass `text` from `App.jsx` into
`ChatPanel`, and have `ChatPanel.jsx` provide it to `chat`. `UploadPanel.jsx` currently accepts pasted
text and `.txt`/`.md` files only; it does not support PDFs. To add website PDF use, allow `.pdf`, retain
the selected `File` in `App.jsx`, pass it through `ChatPanel`, and send each chat request as
`multipart/form-data` with `question`, `language`, and `document_pdf` (the current backend extracts it).

When no document text is included, chat uses the reviewed material in
[backend/rights_sources.json](backend/rights_sources.json). Non-compete responses only report the FTC
rule's status; the index has no state-specific law sources, so it asks for the state or declines to
assess enforceability. For employer pressure to sign, it explains that the reviewed FTC guidance covers
home-improvement contracts and does not support a conclusion about employment agreements.

## Reviewed chat sources and limits

The source index was checked on 2026-12-01 and records each source's title, URL, date when published
or updated, date checked, scope, and reviewed retrieval text.

- DHS/ICE, [Form I-20 student instructions](https://studyinthestates.dhs.gov/assets/sample_formi20.pdf#page=3),
  Form dated 2025-11-30. Supports narrow explanations of F-1 on-campus work, CPT, and off-campus work
  authorization at the level stated in the form. It does not decide an individual's eligibility.
- FTC Consumer Advice, [How To Avoid a Home Improvement Scam](https://consumer.ftc.gov/articles/how-avoid-home-improvement-scam).
  No publication or update date was listed in the reviewed page. This is home-improvement/contractor
  advice; it does not establish rules for employment agreements or whether pressure to sign is unlawful.
- FTC, [Noncompete Rule](https://www.ftc.gov/legal-library/browse/rules/noncompete-rule), rule updated
  2026-02-12. The FTC page says the federal rule is not in effect or enforceable and notes the status
  of its appeal. This source does not determine enforceability under a particular state's law.

The index intentionally contains no state-specific non-compete sources and no government source that
answers whether an employer's pressure to sign an employment agreement is unlawful. Those questions
must remain unanswered unless a reviewed official source is added.

## Run the back end
```
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # edit locally and set GEMINI_API_KEY
uvicorn main:app --reload
```
The server runs at http://localhost:8000. Check it at http://localhost:8000/health.
Keep the API key only in the ignored `backend/.env` file; never commit it. `MODEL` is
optional and defaults to `gemini-3.5-flash-lite`.

## Run the front end
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Needs Node 18 or newer.

### Document chat request

For a document-grounded answer, include the document text in the existing `/chat` request:

```json
{
  "question": "What is the notice deadline?",
  "language": "English",
  "document_text": "...the agreement text..."
}
```

Retrieved excerpts are cited as page, section, or line locations in the answer and in `sources`.
If the question does not match supporting text, the backend returns a cautious unsupported answer with
`confident: false` and no citations. Plain text does not contain page numbers unless it includes form-feed
page breaks or explicit `Page N` markers.

### PDF chat request

The backend accepts PDF documents on the same `/chat` route as `multipart/form-data` with these fields:

- `question` (required)
- `language` (optional, defaults to `English`)
- `document_pdf` (required PDF file)

PDFs are parsed in memory with `pypdf`; extracted text remains separated by original page, and citations
refer to those page numbers. The backend does not persist the PDF or log its contents. The limit is 20 MB
and 500 pages. PDFs must contain selectable text; scanned image-only PDFs are not OCR processed. Encrypted
or unreadable PDFs return a client error. `pypdf` is installed with `pip install -r requirements.txt`.

To try this in Swagger, start the backend, open `http://127.0.0.1:8000/docs`, expand `POST /chat`, select
`multipart/form-data`, enter a question and language, choose a PDF for `document_pdf`, then click Execute.
The answer includes its cited page locations, and `sources` lists the same document pages. If the PDF does
not support the question, the answer clearly abstains and returns no citations.
For a quick retrieval check, ask `What is the title of this paper?`; title questions search the first page
even when the words `title` and `paper` do not appear in the document itself.

Equivalent command-line request:

```sh
curl -X POST http://127.0.0.1:8000/chat \
  -F 'question=What is the notice deadline?' \
  -F 'language=English' \
  -F 'document_pdf=@/path/to/agreement.pdf;type=application/pdf'
```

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
