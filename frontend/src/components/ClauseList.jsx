import { useEffect, useState } from "react";

const FILTERS = ["all", "high", "medium", "low"];
const RTL = ["ar", "ur", "iw", "fa", "ps", "dv", "ug"];
const label = (c) => (c || "other").replace(/-/g, " ").replace(/^./, (ch) => ch.toUpperCase());

export default function ClauseList({ clauses, matches, active, onSelect, language }) {
  const [filter, setFilter] = useState("all");
  const counts = { high: 0, medium: 0, low: 0 };
  clauses.forEach((c) => (counts[c.risk] = (counts[c.risk] || 0) + 1));

  useEffect(() => {
    if (active == null) return;
    document.getElementById(`clause-${active}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [active]);

  return (
    <div>
      <div className="pillbar flush" role="group" aria-label="Filter by risk">
        {FILTERS.map((f) => (
          <button key={f} className={filter === f ? "chip on" : "chip"} aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === "all" ? `All ${clauses.length}` : `${f[0].toUpperCase() + f.slice(1)} ${counts[f] || 0}`}
          </button>
        ))}
      </div>
      {clauses.map((c, i) =>
        filter !== "all" && c.risk !== filter ? null : (
          <article key={i} id={`clause-${i}`} className={`clause risk-${c.risk || "low"} ${active === i ? "active" : ""}`}>
            <button className="clause-btn" onClick={() => onSelect(i)}>
              <span className="clause-head">
                <span className={`badge ${c.risk || "low"}`}>{c.risk || "?"} risk</span>
                <span className="cat">{label(c.category)}</span>
              </span>
              <span className="clause-text" dir={RTL.includes(language) ? "rtl" : "ltr"}>{c.explanation}</span>
              <span className="quote"><span className="quote-label">In your document</span>{c.quote}</span>
            </button>
            {(c.quote_verified === false || !matches[i]) && (
              <p className="warn">We could not find this exact wording in the document. Check this one carefully.</p>
            )}
          </article>
        )
      )}
    </div>
  );
}
