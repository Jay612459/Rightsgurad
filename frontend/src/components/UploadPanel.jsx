import { useRef, useState } from "react";
import Icon from "./Icons.jsx";

export const LANGUAGES = ["English", "Spanish", "Vietnamese", "Nepali", "Hindi", "Chinese", "Arabic"];

const FEATURES = [
  { icon: "marker", title: "Highlights what matters", text: "Risky clauses are marked right in your document, highest risk first." },
  { icon: "globe", title: "Explains in your language", text: `Plain-language explanations and translation in ${LANGUAGES.length} languages.` },
  { icon: "shield", title: "Answers with sources", text: "Every answer links to an official source or the exact passage, or says it is not sure." },
];

// Start screen: shown until a document is loaded.
export default function UploadPanel({ language, setLanguage, busy, notice, dragging, onFile, onSample, onPaste }) {
  const input = useRef(null);
  const [pasted, setPasted] = useState("");

  return (
    <div className="hero">
      <section className="start" aria-labelledby="start-h">
        <span className="kicker">Plain-language help for leases, job offers, and NDAs</span>
        <h1 id="start-h">Know what you are <em>signing</em>.</h1>
        <p className="lede">
          Upload an agreement. RightsGuard highlights the clauses that matter, explains them in your language, and
          shows exactly where each one appears.
        </p>

        <div className={`dropzone ${dragging ? "over" : ""}`}>
          <span className="dz-icon"><Icon name="upload" size={28} /></span>
          <p className="dz-title">{busy ? "Reading your PDF..." : "Drag a document here"}</p>
          <p className="dz-sub">PDF with selectable text, .txt, or .md</p>
          <div className="dz-actions">
            <button className="btn primary" onClick={() => input.current.click()} disabled={busy}>Choose a file</button>
            <button className="btn" onClick={onSample} disabled={busy}>Use a sample NDA</button>
          </div>
          <input
            ref={input} type="file" hidden accept=".pdf,.txt,.md,application/pdf,text/plain"
            onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; if (f) onFile(f); }}
          />
        </div>
        {notice && <p className="error" role="alert">{notice}</p>}

        <div className="start-row">
          <label htmlFor="lang-start">Explain in</label>
          <select id="lang-start" value={language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>

        <details className="paste">
          <summary>Paste text instead</summary>
          <label htmlFor="paste-box" className="sr">Agreement text</label>
          <textarea
            id="paste-box" value={pasted} onChange={(e) => setPasted(e.target.value)}
            placeholder="Paste the text of an NDA, lease, or job offer here."
          />
          <button className="btn" disabled={pasted.trim().length < 50} onClick={() => onPaste(pasted)}>Use this text</button>
          {pasted.trim().length > 0 && pasted.trim().length < 50 && <span className="hint"> Add a little more text.</span>}
        </details>

        <ul className="features">
          {FEATURES.map((f) => (
            <li key={f.title}>
              <span className="feat-icon"><Icon name={f.icon} size={22} /></span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </li>
          ))}
        </ul>

        <p className="fine">RightsGuard does not store your documents. It explains agreements and is not legal advice.</p>
      </section>
    </div>
  );
}
