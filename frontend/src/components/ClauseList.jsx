import { useState } from "react";

const FILTERS = ["all", "high", "medium", "low"];
const RTL = ["Arabic", "Urdu", "Hebrew"];

export default function ClauseList({ clauses, matches, active, onSelect, language }) {
  const [filter, setFilter] = useState("all");
  const counts = { high: 0, medium: 0, low: 0 };
  clauses.forEach((c) => (counts[c.risk] = (counts[c.risk] || 0) + 1));

  return (
    <div>
      <div className="filters" role="group" aria-label="Filter by risk">
        {FILTERS.map((f) => (
          <button key={f} className={filter === f ? "chip on" : "chip"} onClick={() => setFilter(f)}>
            {f === "all" ? `All (${clauses.length})` : `${f[0].toUpperCase() + f.slice(1)} (${counts[f] || 0})`}
          </button>
        ))}
      </div>
      {clauses.map((c, i) =>
        filter !== "all" && c.risk !== filter ? null : (
          <article key={i} className={`clause ${active === i ? "active" : ""}`}>
            <button className="clause-btn" onClick={() => onSelect(i)}>
              <span className={`badge ${c.risk || "low"}`}>{c.risk || "?"} risk</span>
              <span className="cat">{c.category}</span>
              <p dir={RTL.includes(language) ? "rtl" : "ltr"}>{c.explanation}</p>
              <blockquote>{c.quote}</blockquote>
            </button>
            {(c.quote_verified === false || !matches[i]) && (
              <p className="warn">
                We could not find this exact wording in your document. Check this one carefully.
              </p>
            )}
          </article>
        )
      )}
    </div>
  );
}
