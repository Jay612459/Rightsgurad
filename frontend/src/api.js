const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function analyze(text, language) {
  const res = await fetch(`${BASE}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, language }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || "The server could not analyze this text.");
  return data.clauses || [];
}
