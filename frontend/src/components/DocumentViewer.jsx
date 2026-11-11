import { useEffect, useMemo } from "react";
import { buildSegments } from "../highlight.js";

export default function DocumentViewer({ text, clauses, matches, active, onSelect, onEdit }) {
  const segments = useMemo(() => buildSegments(text, matches), [text, matches]);

  useEffect(() => {
    if (active == null) return;
    document.getElementById(`hl-${active}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [active]);

  return (
    <div className="viewer-wrap">
      <div className="viewer" aria-label="Agreement with highlighted clauses">
        {segments.map((s, k) =>
          s.i == null ? (
            <span key={k}>{s.text}</span>
          ) : (
            <mark
              key={k}
              id={`hl-${s.i}`}
              className={`hl ${clauses[s.i].risk || "low"} ${active === s.i ? "active" : ""}`}
              onClick={() => onSelect(s.i)}
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && onSelect(s.i)}
            >
              {s.text}
            </mark>
          )
        )}
      </div>
      <button className="link" onClick={onEdit}>Edit or replace the text</button>
    </div>
  );
}
