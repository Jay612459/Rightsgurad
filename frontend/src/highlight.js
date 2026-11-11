// Find a clause quote inside the document, ignoring differences in whitespace.
export function findQuote(text, quote) {
  const q = (quote || "").trim();
  if (!q) return null;
  const words = q.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const m = new RegExp(words.join("\\s+"), "i").exec(text);
  return m ? { start: m.index, end: m.index + m[0].length } : null;
}

// Split the document into plain and highlighted pieces (skips overlapping clauses).
export function buildSegments(text, matches) {
  const spans = matches
    .map((m, i) => (m ? { ...m, i } : null))
    .filter(Boolean)
    .sort((a, b) => a.start - b.start);
  const out = [];
  let pos = 0;
  for (const s of spans) {
    if (s.start < pos) continue;
    if (s.start > pos) out.push({ text: text.slice(pos, s.start) });
    out.push({ text: text.slice(s.start, s.end), i: s.i });
    pos = s.end;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}
