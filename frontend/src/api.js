const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || "The server could not complete this request.");
  return data;
}

// POST /analyze  {text, language}   -> {clauses: [...]}
export async function analyze(text, language) {
  return (await post("/analyze", { text, language })).clauses || [];
}

// POST /translate {text, language}  -> {translation: "..."}
export async function translate(text, language) {
  return (await post("/translate", { text, language })).translation || null;
}

// POST /chat {question, language}   -> {answer, sources: [{title, url, date}], confident: bool}
export async function chat(question, language) {
  return post("/chat", { question, language });
}
