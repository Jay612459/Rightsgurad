import { useEffect, useMemo, useState } from "react";
import { analyze, translate, health, API_BASE } from "./api.js";
import { findQuote } from "./highlight.js";
import { SAMPLE_TEXT, demoAnalyze, demoTranslate } from "./demo.js";
import UploadPanel from "./components/UploadPanel.jsx";
import DocumentViewer from "./components/DocumentViewer.jsx";
import ClauseList from "./components/ClauseList.jsx";
import ChatPanel from "./components/ChatPanel.jsx";

export default function App() {
  // The current document lives here so the upload panel, analysis, and chat all share it.
  const [text, setText] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [language, setLanguage] = useState("English");
  const [resultLang, setResultLang] = useState("English");
  const [clauses, setClauses] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [active, setActive] = useState(null);
  const [demo, setDemo] = useState(true);
  const [mode, setMode] = useState("original");
  const [translation, setTranslation] = useState(null);
  const [tState, setTState] = useState("idle");
  const [conn, setConn] = useState("idle");

  const replaceWithText = (t) => { setText(t); setPdfFile(null); };
  const replaceWithPdf = (f) => { setPdfFile(f); setText(""); };
  const clearDocument = () => { setText(""); setPdfFile(null); setError(""); };

  async function checkConnection() {
    setConn("checking");
    setConn((await health()) ? "ok" : "down");
  }
  useEffect(() => { if (!demo) checkConnection(); }, [demo]);

  const matches = useMemo(() => (clauses || []).map((c) => findQuote(text, c.quote)), [clauses, text]);

  async function onAnalyze() {
    if (pdfFile) return setError("Clause analysis works with pasted text or .txt files. PDFs can be used in the chat below.");
    setLoading(true);
    setError("");
    try {
      const result = demo ? await demoAnalyze(language) : await analyze(text, language);
      setClauses(result);
      setResultLang(language);
      setActive(null);
      setMode("original");
      setTranslation(null);
      setTState("idle");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!clauses || mode === "original" || tState !== "idle") return;
    if (resultLang === "English") return setTState("none");
    setTState("loading");
    (demo ? demoTranslate(resultLang, text) : translate(text, resultLang))
      .then((t) => (t ? (setTranslation(t), setTState("done")) : setTState("none")))
      .catch(() => setTState("error"));
  }, [clauses, mode, tState, resultLang, demo, text]);

  return (
    <>
      <header>
        <h1>RightsGuard</h1>
        <p>Understand an agreement in your own language and know what to ask before you sign.</p>
      </header>
      <label className="demo-toggle">
        <input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} />
        Demo mode (sample results, no back end needed)
        {!demo && (
          <span className="conn">
            {" "}Back end ({API_BASE}):{" "}
            {conn === "checking" ? "checking..." : conn === "ok" ? "connected" : conn === "down" ? "not reachable" : ""}
            {" "}<button className="link" onClick={checkConnection}>Check connection</button>
          </span>
        )}
      </label>
      <div className="banner" role="note">
        This is not legal advice. For decisions about your case, talk to a licensed attorney or a legal aid organization.
      </div>
      <main>
        <section aria-labelledby="doc-h" className={mode === "side" ? "wide" : ""}>
          <h2 id="doc-h">Agreement</h2>
          {clauses ? (
            <DocumentViewer
              text={text} clauses={clauses} matches={matches} active={active}
              onSelect={setActive} onEdit={() => setClauses(null)}
              mode={mode} onMode={setMode} translation={translation} tState={tState} resultLang={resultLang}
            />
          ) : (
            <UploadPanel
              text={text} pdfFile={pdfFile} language={language} setLanguage={setLanguage}
              loading={loading} demo={demo}
              onTextChange={setText} onTextFile={replaceWithText} onPdfFile={replaceWithPdf}
              onClear={clearDocument} onSample={() => replaceWithText(SAMPLE_TEXT)} onAnalyze={onAnalyze}
            />
          )}
          {error && <p className="error" role="alert">{error}</p>}
        </section>
        <section aria-labelledby="cl-h" className={mode === "side" ? "wide" : ""}>
          <h2 id="cl-h">Key clauses</h2>
          {clauses ? (
            clauses.length ? (
              <ClauseList clauses={clauses} matches={matches} active={active} onSelect={setActive} language={resultLang} />
            ) : (
              <p className="empty">No key clauses found in this text.</p>
            )
          ) : (
            <p className="empty">Analyze an agreement to see its key clauses here, highest risk first. Select one to find it in the document.</p>
          )}
        </section>
        <section aria-labelledby="chat-h" className="wide">
          <h2 id="chat-h">Ask about your rights</h2>
          <ChatPanel language={language} demo={demo} document={{ text, pdf: pdfFile }} />
        </section>
      </main>
    </>
  );
}
