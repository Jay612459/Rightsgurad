// Back end URL. Set VITE_API_BASE_URL at build time (see frontend/.env.example).
// VITE_API_URL is still read so older .env files keep working.
// Vite env values are PUBLIC: never put an API key (such as the Gemini key) here.
const RAW = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "http://localhost:8000";
export const API_BASE = RAW.replace(/\/+$/, "");
export const MAX_PDF_BYTES = 20 * 1024 * 1024; // same limit as the back end

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.status = status;
  }
}

function friendly(status, detail) {
  if (typeof detail === "string" && detail && status < 500) return detail;
  if (status === 404) return "This feature is not available on the server yet.";
  if (status === 413) return "That file or text is too large for the server.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  if (status === 503 && typeof detail === "string") return `The server is not ready: ${detail}`;
  if (status >= 500) return "The language model had trouble with this request. Please try again in a moment.";
  return "The server could not complete this request.";
}

async function request(path, options) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, options);
  } catch {
    throw new ApiError("Cannot reach the RightsGuard server. Check your connection, or that the back end is running.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(friendly(res.status, data.detail), res.status);
  return data;
}

const postJson = (path, body) =>
  request(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

// GET /health -> true when the back end answers
export async function health() {
  try {
    return (await request("/health")).ok === true;
  } catch {
    return false;
  }
}

// POST /analyze  {text, language} -> clauses. Text only: the back end does not analyze PDFs.
export async function analyze(text, language) {
  return (await postJson("/analyze", { text, language })).clauses || [];
}

// POST /translate {text, language} -> translation
export async function translate(text, language) {
  return (await postJson("/translate", { text, language })).translation || null;
}

// POST /revise {text, instruction, language} -> {revision}
export async function revise(text, instruction, language, pageStarts = []) {
  return (await postJson("/revise", { text, instruction, language, page_starts: pageStarts }));
}

// POST /chat -> {answer, sources: [{title, url, date}], confident}
// doc = { text, pdf }:
//   pdf  -> multipart form data (question, language, document_pdf). The browser sets the
//           Content-Type header with its boundary, so we must NOT set it ourselves.
//   text -> JSON with document_text
//   none -> JSON without a document (answers come from the official-source library)
export async function chat(question, language, doc = {}) {
  if (doc.pdf) {
    const form = new FormData();
    form.append("question", question);
    form.append("language", language);
    form.append("document_pdf", doc.pdf, doc.pdf.name);
    return request("/chat", { method: "POST", body: form });
  }
  const body = { question, language };
  if (doc.text && doc.text.trim()) body.document_text = doc.text;
  return postJson("/chat", body);
}
