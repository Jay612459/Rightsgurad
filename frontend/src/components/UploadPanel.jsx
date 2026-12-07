import { useState } from "react";
import { MAX_PDF_BYTES } from "../api.js";

const LANGUAGES = ["English", "Spanish", "Vietnamese", "Nepali", "Hindi", "Chinese", "Arabic"];

export default function UploadPanel({
  text, pdfFile, language, setLanguage, loading, demo,
  onTextChange, onTextFile, onPdfFile, onClear, onSample, onAnalyze,
}) {
  const [notice, setNotice] = useState("");

  function onFile(e) {
    const file = e.target.files[0];
    e.target.value = ""; // lets the same file be chosen again later
    if (!file) return;
    setNotice("");
    if (/\.pdf$/i.test(file.name) || file.type === "application/pdf") {
      if (file.size > MAX_PDF_BYTES) return setNotice("That PDF is over 20 MB. Please choose a smaller file.");
      return onPdfFile(file);
    }
    if (/\.(txt|md)$/i.test(file.name)) {
      const reader = new FileReader();
      reader.onload = () => onTextFile(String(reader.result));
      reader.readAsText(file);
      return;
    }
    setNotice("Please choose a .txt, .md, or .pdf file, or paste the text.");
  }

  const hasDoc = Boolean(pdfFile) || text.trim().length > 0;

  return (
    <div className="upload">
      {pdfFile ? (
        <div className="docchip">
          <strong>{pdfFile.name}</strong>
          <span className="cat">{pdfFile.size < 1024 * 1024 ? `${Math.max(1, Math.round(pdfFile.size / 1024))} KB` : `${(pdfFile.size / 1024 / 1024).toFixed(1)} MB`}</span>
          <p className="hint">
            PDF selected. You can ask questions about it in the chat below. Highlighting clauses works with pasted
            text or .txt files only, because the back end cannot analyze PDFs yet.
          </p>
        </div>
      ) : (
        <>
          <label htmlFor="agreement">Paste your agreement</label>
          <textarea
            id="agreement"
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder="Paste the text of an NDA, lease, or job offer here."
          />
        </>
      )}
      <div className="controls">
        <label className="file">
          Load .txt or PDF
          <input type="file" accept=".txt,.md,.pdf,application/pdf" onChange={onFile} />
        </label>
        <button onClick={onSample}>Use sample NDA</button>
        {hasDoc && <button onClick={onClear}>Clear document</button>}
        <label htmlFor="lang">Explain in</label>
        <select id="lang" value={language} onChange={(e) => setLanguage(e.target.value)}>
          {LANGUAGES.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <button className="primary" onClick={onAnalyze} disabled={loading || Boolean(pdfFile) || text.trim().length < 50}>
          {loading ? "Analyzing..." : "Analyze agreement"}
        </button>
      </div>
      {notice && <p className="error" role="alert">{notice}</p>}
      {demo && language !== "English" && language !== "Spanish" && (
        <p className="hint">Demo mode explains in English and Spanish only. Other languages need the back end.</p>
      )}
      {!pdfFile && text.trim().length > 0 && text.trim().length < 50 && (
        <p className="hint">Add a little more text so there is something to analyze.</p>
      )}
    </div>
  );
}
