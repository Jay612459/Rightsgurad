# RightsGuard front end (React + Vite)

    npm install
    npm run dev        # http://localhost:5173

## Back end URL
Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` (default http://localhost:8000).
Vite bakes this value in when the site is built, so after changing it, rebuild (`npm run build`).
Vite env values are public. Never put the Gemini key here; it belongs only in `backend/.env`.

## Modes
- Demo mode (default): sample data, no back end needed.
- Live mode: untick Demo mode. The page shows whether `GET /health` answers.

## Document and chat
- The current document (pasted text, .txt/.md, or one PDF) lives in App.jsx and is shared with the chat panel.
- Text -> POST /chat as JSON with `document_text`. PDF -> multipart form data (`question`, `language`, `document_pdf`).
- With a document attached, answers come only from that document. Switch to "Official rights sources" for visa and rights questions.
- /analyze and /translate take text only. PDF clause analysis needs a back end change (for example an /extract endpoint).

## Structure
- src/api.js        all back end calls, friendly error messages, health check
- src/App.jsx       page layout and shared state (document, language, clauses)
- src/demo.js       sample data for demo mode
- src/components/   UploadPanel, DocumentViewer, ClauseList, ChatPanel
