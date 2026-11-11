import { useEffect, useMemo } from "react";
import { buildSegments } from "../highlight.js";

const RTL = ["Arabic", "Urdu", "Hebrew"];
const MODES = [["original", "Original"], ["translation", "Translation"], ["side", "Side by side"]];

export default function DocumentViewer({
  text, clauses, matches, active, onSelect, onEdit,
  mode, onMode, translation, tState, resultLang,
}) {
  const segments = useMemo(() => buildSegments(text, matches), [text, matches]);

  useEffect(() => {
    if (active == null) return;
    document.getElementById(`hl-${active}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [active, mode]);

  const original = (
    <div className="viewer" aria-label="Original agreement with highlighted clauses">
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
  );

  let translated;
  if (tState === "loading") translated = <p className="empty">Translating...</p>;
  else if (tState === "none")
    translated = (
      <p className="empty">
        {resultLang === "English"
          ? "Choose a language other than English to see a translation."
          : "Demo mode only translates the sample NDA into Spanish. Turn off demo mode to use the back end."}
      </p>
    );
  else if (tState === "error") translated = <p className="error">The translation failed. Try again.</p>;
  else
    translated = (
      <div className="viewer translated" dir={RTL.includes(resultLang) ? "rtl" : "ltr"} aria-label="Translated agreement">
        {translation}
      </div>
    );

  return (
    <div className="viewer-wrap">
      <div className="tabs" role="group" aria-label="Document view">
        {MODES.map(([id, label]) => (
          <button key={id} className={mode === id ? "chip on" : "chip"} onClick={() => onMode(id)}>
            {label}
          </button>
        ))}
      </div>
      {mode === "original" && original}
      {mode === "translation" && translated}
      {mode === "side" && (
        <div className="split">
          <div><h3>Original</h3>{original}</div>
          <div><h3>{resultLang}</h3>{translated}</div>
        </div>
      )}
      <button className="link" onClick={onEdit}>Edit or replace the text</button>
    </div>
  );
}
