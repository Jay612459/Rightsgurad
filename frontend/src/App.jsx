import { useMemo, useState } from "react";
import { analyze } from "./api.js";
import { findQuote } from "./highlight.js";
import { SAMPLE_TEXT, demoAnalyze } from "./demo.js";
import UploadPanel from "./components/UploadPanel.jsx";
import DocumentViewer from "./components/DocumentViewer.jsx";
import ClauseList from "./components/ClauseList.jsx";

export default function App() {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("English");
  const [clauses, setClauses] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [active, setActive] = useState(null);
  const [demo, setDemo] = useState(true);

  const matches = useMemo(
    () => (clauses || []).map((c) => findQuote(text, c.quote)),
    [clauses, text]
  );

  async function onAnalyze() {
    setLoading(true);
    setError("");
    try {
      setClauses(demo ? await demoAnalyze(language) : await analyze(text, language));
      setActive(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header>
        <h1>RightsGuard</h1>
        <p>Understand an agreement in your own language and know what to ask before you sign.</p>
      </header>
      <label className="demo-toggle">
        <input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} />
        Demo mode (sample results, no back end needed)
      </label>
      <div className="banner" role="note">
        This is not legal advice. For decisions about your case, talk to a licensed attorney or a legal aid organization.
      </div>
      <main>
        <section aria-labelledby="doc-h">
          <h2 id="doc-h">Agreement</h2>
          {clauses ? (
            <DocumentViewer
              text={text}
              clauses={clauses}
              matches={matches}
              active={active}
              onSelect={setActive}
              onEdit={() => setClauses(null)}
            />
          ) : (
            <UploadPanel
              text={text}
              setText={setText}
              language={language}
              setLanguage={setLanguage}
              onAnalyze={onAnalyze}
              loading={loading}
              onSample={() => setText(SAMPLE_TEXT)}
              demo={demo}
            />
          )}
          {error && <p className="error" role="alert">{error}</p>}
        </section>
        <section aria-labelledby="cl-h">
          <h2 id="cl-h">Key clauses</h2>
          {clauses ? (
            clauses.length ? (
              <ClauseList clauses={clauses} matches={matches} active={active} onSelect={setActive} language={language} />
            ) : (
              <p className="empty">No key clauses found in this text.</p>
            )
          ) : (
            <p className="empty">Analyze an agreement to see its key clauses here, highest risk first. Select one to find it in the document.</p>
          )}
        </section>
      </main>
    </>
  );
}
