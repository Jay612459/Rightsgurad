import { useEffect, useMemo, useRef, useState } from "react";
import { analyze, translate, health, API_BASE, MAX_PDF_BYTES } from "./api.js";
import { findQuote, locateCitation } from "./highlight.js";
import { SAMPLE_TEXT, demoAnalyze, demoTranslate } from "./demo.js";
import Header from "./components/Header.jsx";
import Icon from "./components/Icons.jsx";
import UploadPanel from "./components/UploadPanel.jsx";
import DocumentViewer from "./components/DocumentViewer.jsx";
import ClauseList from "./components/ClauseList.jsx";
import ChatPanel from "./components/ChatPanel.jsx";
import RevisionPanel from "./components/RevisionPanel.jsx";

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage may be blocked */ } },
};

export default function App() {
  // The current document is shared by the viewer, analysis, and chat.
  // doc = { name, text, pdf (File or null), pageStarts: [] }
  const [doc, setDoc] = useState(null);
  const [theme, setTheme] = useState(() => (store.get("rg-theme2", "light") === "dark" ? "dark" : "light"));
  const [demo, setDemoState] = useState(() => store.get("rg-mode", "demo") !== "live");
  const [language, setLanguage] = useState("en");
  const [resultLang, setResultLang] = useState("en");
  const [clauses, setClauses] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [active, setActive] = useState(null);
  const [mode, setMode] = useState("original");
  const [translation, setTranslation] = useState(null);
  const [tState, setTState] = useState("idle");
  const [tab, setTab] = useState("clauses");
  const [conn, setConn] = useState("idle");
  const [dragging, setDragging] = useState(false);
  const [focus, setFocus] = useState(null);
  const [miss, setMiss] = useState("");
  const [chatKey, setChatKey] = useState(0);
  const [acceptedRevision, setAcceptedRevision] = useState(null);
  const paneRef = useRef(null);
  const focusTimer = useRef(null);

  const text = doc ? doc.text : "";
  const matches = useMemo(() => (clauses || []).map((c) => findQuote(text, c.quote)), [clauses, text]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    store.set("rg-theme2", theme);
  }, [theme]);

  function setDemo(v) { setDemoState(v); store.set("rg-mode", v ? "demo" : "live"); }

  // Clear everything about the current document so a new one starts fresh (no page refresh needed).
  function resetAll() {
    clearTimeout(focusTimer.current);
    setDoc(null); setClauses(null); setActive(null); setMode("original");
    setTranslation(null); setTState("idle"); setError(""); setNotice("");
    setAcceptedRevision(null);
    setFocus(null); setMiss(""); setTab("clauses"); setLoading(false);
    setChatKey((k) => k + 1);
  }
  function startDoc(d) { resetAll(); setDoc(d); }

  async function loadFile(file) {
    setNotice("");
    const isPdf = /\.pdf$/i.test(file.name) || file.type === "application/pdf";
    const isText = /\.(txt|md)$/i.test(file.name) || (file.type || "").startsWith("text/");
    if (!isPdf && !isText) return setNotice("Please choose a PDF, .txt, or .md file.");
    if (isPdf) {
      if (file.size > MAX_PDF_BYTES) return setNotice("That PDF is over 20 MB. Please choose a smaller file.");
      setReading(true);
      try {
        // Loaded on demand so the PDF reader does not slow down the first page load.
        const { readPdf } = await import("./pdfText.js");
        const { text: t, pageStarts } = await readPdf(file);
        startDoc({ name: file.name, text: t, pdf: file, pageStarts });
      } catch (e) {
        setNotice(e && e.name === "PdfError" ? e.message : "This PDF could not be read.");
      } finally {
        setReading(false);
      }
      return;
    }
    const t = await file.text();
    if (t.trim().length < 20) return setNotice("That file looks empty.");
    startDoc({ name: file.name, text: t, pdf: null, pageStarts: [] });
  }

  // Drag and drop anywhere on the page: opens the file, replacing the current document.
  const loadRef = useRef(loadFile);
  loadRef.current = loadFile;
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e) => Array.from(e.dataTransfer?.types || []).includes("Files");
    const enter = (e) => { if (hasFiles(e)) { e.preventDefault(); depth++; setDragging(true); } };
    const over = (e) => { if (hasFiles(e)) e.preventDefault(); };
    const leave = (e) => { if (hasFiles(e)) { depth = Math.max(0, depth - 1); if (!depth) setDragging(false); } };
    const drop = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault(); depth = 0; setDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) loadRef.current(f);
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
    };
  }, []);

  async function checkConnection() {
    setConn("checking");
    setConn((await health()) ? "ok" : "down");
  }
  useEffect(() => { if (!demo) checkConnection(); }, [demo]);

  async function onAnalyze() {
    if (!doc) return;
    setError("");
    if (demo && !["en", "es"].includes(language)) {
      return setError("This language needs Live mode. The demo only includes English and Spanish examples.");
    }
    if (demo && doc.text !== SAMPLE_TEXT) {
      return setError("Demo mode only analyzes the sample NDA. Switch to Live to analyze your own document.");
    }
    setLoading(true);
    try {
      const result = demo ? await demoAnalyze(language) : await analyze(doc.text, language);
      setClauses(result); setResultLang(language); setActive(null);
      setMode("original"); setTranslation(null); setTState("idle"); setTab("clauses");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  // Load the translation the first time a translated view is opened.
  useEffect(() => {
    if (!clauses || mode === "original" || tState !== "idle") return;
    if (resultLang === "en") return setTState("none");
    setTState("loading");
    (demo ? demoTranslate(resultLang, text) : translate(text, resultLang))
      .then((t) => (t ? (setTranslation(t), setTState("done")) : setTState("none")))
      .catch(() => setTState("error"));
  }, [clauses, mode, tState, resultLang, demo, text]);

  // A chat reference was clicked: find the passage and highlight it in the document.
  function onCite(source) {
    const r = doc && locateCitation(doc.text, source, doc.pageStarts);
    if (!r) return setMiss("We could not find that passage in the document view. The reference names where the answer came from.");
    setMiss("");
    setMode((m) => (m === "translation" ? "original" : m));
    const nonce = Date.now();
    setFocus({ start: r.start, end: r.end, nonce });
    clearTimeout(focusTimer.current);
    focusTimer.current = setTimeout(() => setFocus((f) => (f && f.nonce === nonce ? null : f)), 5000);
    requestAnimationFrame(() => {
      const el = paneRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) el.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }

  const selectClause = (i) => { setActive(i); setTab("clauses"); };

  return (
    <>
      <Header
        demo={demo} setDemo={setDemo} conn={conn} onCheck={checkConnection}
        hasDoc={Boolean(doc)} onReset={resetAll} apiBase={API_BASE} theme={theme} setTheme={setTheme}
      />
      <div className="notice" role="note">
        <div className="notice-inner">
          <Icon name="info" size={16} />
          RightsGuard explains documents. It is not legal advice. For decisions about your case, talk to a licensed attorney or a legal aid organization.
        </div>
      </div>

      {!doc ? (
        <UploadPanel
          language={language} setLanguage={setLanguage} busy={reading} notice={notice} dragging={dragging}
          onFile={loadFile}
          onSample={() => startDoc({ name: "Sample NDA", text: SAMPLE_TEXT, pdf: null, pageStarts: [] })}
          onPaste={(t) => startDoc({ name: "Pasted text", text: t, pdf: null, pageStarts: [] })}
        />
      ) : (
        <main className={`workspace ${mode === "side" && clauses ? "wide-doc" : ""}`}>
          <DocumentViewer
            doc={doc} clauses={clauses} matches={matches} active={active} onSelect={selectClause}
            mode={mode} onMode={setMode} translation={translation} tState={tState} resultLang={resultLang}
            focus={focus} miss={miss} error={error} language={language} setLanguage={setLanguage}
            onAnalyze={onAnalyze} loading={loading} paneRef={paneRef}
          />
          <aside className="pane side" aria-label="Analysis and questions">
            <div className="tabs" role="tablist">
              <button role="tab" aria-selected={tab === "clauses"} className={tab === "clauses" ? "tab on" : "tab"} onClick={() => setTab("clauses")}>
                <Icon name="clauses" size={16} /> Key clauses {clauses && <span className="count">{clauses.length}</span>}
              </button>
              <button role="tab" aria-selected={tab === "ask"} className={tab === "ask" ? "tab on" : "tab"} onClick={() => setTab("ask")}>
                <Icon name="chat" size={16} /> Ask about your rights
              </button>
              <button role="tab" aria-selected={tab === "revise"} className={tab === "revise" ? "tab on" : "tab"} onClick={() => setTab("revise")}>
                Revise document
              </button>
            </div>
            <div className="side-body" role="tabpanel">
              {tab === "clauses" && (
                clauses ? (
                  clauses.length ? (
                    <ClauseList clauses={clauses} matches={matches} active={active} onSelect={selectClause} language={resultLang} />
                  ) : <p className="empty">No key clauses were found in this text.</p>
                ) : (
                  <div className="placeholder">
                    <p className="ph-title">No analysis yet</p>
                    <p className="empty">Choose Analyze agreement to see the clauses that matter, highest risk first. Select one to find it in the document.</p>
                  </div>
                )
              )}
              <div className="chat-wrap" hidden={tab !== "ask"}>
                <ChatPanel
                  key={chatKey} language={language} demo={demo}
                  document={{ text, pdf: doc.pdf }} onCite={onCite}
                />
              </div>
              <div className="revision-wrap" hidden={tab !== "revise"}>
                <RevisionPanel
                  text={text} pageStarts={doc.pageStarts || []} language={language} demo={demo}
                  acceptedRevision={acceptedRevision} onAccept={setAcceptedRevision}
                />
              </div>
            </div>
          </aside>
        </main>
      )}

      {dragging && (
        <div className="veil" aria-hidden="true">
          <div className="veil-box">{doc ? "Drop to open this document instead" : "Drop to open this document"}</div>
        </div>
      )}
    </>
  );
}
