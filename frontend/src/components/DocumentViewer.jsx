import { useEffect, useMemo } from "react";
import { buildSegments, withPageMarks } from "../highlight.js";
import Icon from "./Icons.jsx";
import { LANGUAGES } from "./UploadPanel.jsx";

const RTL = ["ar", "ur", "iw", "fa", "ps", "dv", "ug"];
const MODES = [["original", "Original"], ["translation", "Translation"], ["side", "Side by side"]];

export default function DocumentViewer({
  doc, clauses, matches, active, onSelect, mode, onMode, translation, tState, resultLang,
  focus, miss, error, language, setLanguage, onAnalyze, loading, paneRef,
}) {
  const analyzed = Boolean(clauses);
  const text = doc.text;

  const segments = useMemo(() => {
    const ranges = analyzed ? matches.map((m, i) => (m ? { ...m, i } : null)).filter(Boolean) : [];
    const f = focus ? { start: focus.start, end: focus.end, kind: "cite" } : null;
    const kept = f ? ranges.filter((r) => r.end <= f.start || r.start >= f.end) : ranges;
    return withPageMarks(buildSegments(text, f ? [...kept, f] : kept), doc.pageStarts);
  }, [text, matches, analyzed, focus, doc.pageStarts]);

  useEffect(() => {
    if (active == null) return;
    document.getElementById(`hl-${active}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [active, mode]);

  useEffect(() => {
    if (!focus) return;
    document.getElementById("cite-hit")?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [focus?.nonce]);

  const original = (
    <div className="paper" tabIndex={0} aria-label="Original agreement">
      {segments.map((s, k) => {
        if (s.page) return <div key={k} className="pagemark"><span>Page {s.page}</span></div>;
        if (s.kind === "cite")
          return <mark key={k} id={s.cont ? undefined : "cite-hit"} className="hl cite">{s.text}</mark>;
        if (s.i == null) return <span key={k}>{s.text}</span>;
        return (
          <mark
            key={k} id={s.cont ? undefined : `hl-${s.i}`} tabIndex={0}
            className={`hl ${clauses[s.i].risk || "low"} ${active === s.i ? "active" : ""}`}
            onClick={() => onSelect(s.i)}
            onKeyDown={(e) => e.key === "Enter" && onSelect(s.i)}
          >
            {s.text}
          </mark>
        );
      })}
    </div>
  );

  let translated;
  if (tState === "loading") translated = <div className="paper"><p className="empty">Translating...</p></div>;
  else if (tState === "none")
    translated = (
      <div className="paper"><p className="empty">
        {resultLang === "en"
          ? "Choose a language other than English and analyze again to see a translation."
          : "Demo mode only includes a Spanish sample translation. Switch to Live for this language."}
      </p></div>
    );
  else if (tState === "error") translated = <div className="paper"><p className="error">The translation failed. Try again.</p></div>;
  else
    translated = (
      <div className="paper translated" dir={RTL.includes(resultLang) ? "rtl" : "ltr"} aria-label="Translated agreement">
        {translation}
      </div>
    );

  const pages = doc.pageStarts.length;
  const meta = [pages > 1 ? `${pages} pages` : null, `${text.length.toLocaleString()} characters`].filter(Boolean).join(" · ");

  return (
    <section className="pane doc-pane" ref={paneRef} aria-label="Document">
      <div className="doc-toolbar">
        <div className="filechip">
          <Icon name="file" />
          <strong title={doc.name}>{doc.name}</strong>
          <span className="muted">{meta}</span>
        </div>
        <div className="doc-controls">
          <label htmlFor="lang">Explain in</label>
          <select id="lang" value={language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGUAGES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
          </select>
          <button className="btn primary" onClick={onAnalyze} disabled={loading || text.trim().length < 50}>
            {loading ? "Analyzing..." : analyzed ? "Analyze again" : "Analyze agreement"}
          </button>
        </div>
      </div>
      {error && <p className="error banner-msg" role="alert">{error}</p>}
      {analyzed && language !== resultLang && (
        <p className="hint banner-msg">The language changed. Choose Analyze again to update the explanations.</p>
      )}
      {analyzed && (
        <div className="pillbar" role="group" aria-label="Document view">
          {MODES.map(([id, label]) => (
            <button key={id} className={mode === id ? "chip on" : "chip"} aria-pressed={mode === id} onClick={() => onMode(id)}>{label}</button>
          ))}
        </div>
      )}
      {miss && <p className="hint banner-msg" role="status">{miss}</p>}
      {mode === "side" && analyzed ? (
        <div className="split">
          <div className="split-col"><h3>Original</h3>{original}</div>
          <div className="split-col"><h3>{LANGUAGES.find(([code]) => code === resultLang)?.[1] || resultLang}</h3>{translated}</div>
        </div>
      ) : mode === "translation" && analyzed ? translated : original}
    </section>
  );
}
