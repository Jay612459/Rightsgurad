const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Case- and whitespace-insensitive search. Returns {start, end} or null.
function fuzzy(text, needle) {
  const words = (needle || "").trim().split(/\s+/).filter(Boolean).map(esc);
  if (!words.length) return null;
  const m = new RegExp(words.join("\\s+"), "i").exec(text);
  return m ? { start: m.index, end: m.index + m[0].length } : null;
}

export const findQuote = (text, quote) => fuzzy(text, quote);

// Split the document into pieces. `ranges` = [{start, end, i?, kind?}]; overlapping ranges are skipped.
export function buildSegments(text, ranges) {
  const spans = ranges.filter(Boolean).sort((a, b) => a.start - b.start);
  const out = [];
  let pos = 0;
  for (const s of spans) {
    if (s.start < pos) continue;
    if (s.start > pos) out.push({ text: text.slice(pos, s.start), start: pos });
    out.push({ text: text.slice(s.start, s.end), start: s.start, i: s.i, kind: s.kind });
    pos = s.end;
  }
  if (pos < text.length) out.push({ text: text.slice(pos), start: pos });
  return out;
}

// Insert {page: n} markers at each page start (used for PDFs).
export function withPageMarks(segments, pageStarts) {
  if (!pageStarts || pageStarts.length < 2) return segments;
  const out = [];
  let next = 0;
  for (const seg of segments) {
    let rest = seg;
    for (;;) {
      while (next < pageStarts.length && pageStarts[next] <= rest.start) out.push({ page: ++next });
      const end = rest.start + rest.text.length;
      if (next < pageStarts.length && pageStarts[next] < end) {
        const cut = pageStarts[next] - rest.start;
        out.push({ ...rest, text: rest.text.slice(0, cut) });
        rest = { ...rest, text: rest.text.slice(cut), start: pageStarts[next], cont: true };
      } else {
        out.push(rest);
        break;
      }
    }
  }
  return out;
}

// Extend a match to the end of its paragraph (at most 700 characters) so the reader sees the passage.
function paragraph(text, start, end) {
  const nl = text.indexOf("\n\n", end);
  const stop = nl === -1 ? text.length : nl;
  return { start, end: Math.min(Math.max(end, stop), start + 700), kind: "cite" };
}

// Work out where in the document a chat citation points.
// Back end titles look like "Provided document — Page 2, Section: 8. Liquidated Damages".
// If the back end ever sends an `excerpt`, that is used first.
export function locateCitation(text, source, pageStarts = []) {
  if (source.excerpt) {
    const m = fuzzy(text, source.excerpt.slice(0, 200));
    if (m) return paragraph(text, m.start, m.end);
  }
  const loc = (source.title || "").replace(/^Provided document\s*[—–-]\s*/, "");
  const page = /Page\s+(\d+)/i.exec(loc);
  const section = /Section:\s*(.+)$/i.exec(loc);
  let from = 0, to = text.length;
  if (page && pageStarts.length) {
    const p = Number(page[1]) - 1;
    if (p >= 0 && p < pageStarts.length) {
      from = pageStarts[p];
      to = pageStarts[p + 1] ?? text.length;
    }
  }
  if (section) {
    for (const n of [80, 40, 25]) {
      const needle = section[1].trim().slice(0, n);
      const inPage = fuzzy(text.slice(from, to), needle);
      if (inPage) return paragraph(text, from + inPage.start, from + inPage.end);
      const anywhere = fuzzy(text, needle);
      if (anywhere) return paragraph(text, anywhere.start, anywhere.end);
    }
  }
  const lines = /(?:Text|Document) lines\s+(\d+)-\d+/i.exec(loc);
  if (lines) {
    const target = Number(lines[1]);
    let offset = 0;
    const all = text.split("\n");
    for (let k = 0; k < Math.min(target - 1, all.length); k++) offset += all[k].length + 1;
    return paragraph(text, offset, Math.min(offset + 1, text.length));
  }
  if (page && pageStarts.length && from < text.length) return paragraph(text, from, from + 1);
  return null;
}
