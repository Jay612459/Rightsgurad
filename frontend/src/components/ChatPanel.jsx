import { useEffect, useRef, useState } from "react";
import { chat } from "../api.js";
import { demoChat } from "../demo.js";
import { parseAnswer } from "../format.js";
import Icon from "./Icons.jsx";
import { LogoMark } from "./Logo.jsx";

const SUGGESTIONS = {
  official: ["Can I work off campus on an F-1 visa?", "Is this non-compete enforceable?", "What if I am pressured to sign a contract today?"],
  document: ["What are the deadlines in this document?", "What are the penalties if I break it?", "What happens if I leave early?"],
};

const isDocSource = (s) => (s.url || "").startsWith("#");
const clip = (t, n) => (t.length > n ? `${t.slice(0, n - 1).trim()}…` : t);

function Reference({ s, onCite }) {
  if (isDocSource(s)) {
    const label = s.title.replace(/^Provided document\s*[—–-]\s*/, "").replace(/,?\s*Section:\s*/i, " · ");
    return (
      <li>
        <button className="ref" onClick={() => onCite(s)}>
          <Icon name="locate" />
          <span className="ref-title">{clip(label, 90)}</span>
          <span className="ref-go">Show in document</span>
        </button>
      </li>
    );
  }
  let host = "";
  try { host = new URL(s.url).hostname.replace(/^www\./, ""); } catch { /* keep empty */ }
  return (
    <li>
      <a className="ref" href={s.url} target="_blank" rel="noreferrer">
        <Icon name="external" />
        <span className="ref-title">{s.title}</span>
        <span className="ref-go">Open source</span>
        <span className="ref-meta">{[host, s.date].filter(Boolean).join(" · ")}</span>
      </a>
    </li>
  );
}

export default function ChatPanel({ language, demo, document: doc, onCite }) {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [pref, setPref] = useState(null);
  const logRef = useRef(null);

  const hasDoc = !demo && Boolean(doc.pdf || (doc.text || "").trim());
  const source = hasDoc && pref !== "official" ? "document" : "official";
  const docLabel = doc.pdf ? doc.pdf.name : "your document";

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [msgs, busy]);

  async function send(question) {
    const q = question.trim();
    if (!q || busy) return;
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setBusy(true);
    try {
      if (demo && !["en", "es"].includes(language)) {
        throw new Error("This language needs Live mode. The demo only includes English and Spanish examples.");
      }
      const r = demo ? await demoChat(q, language) : await chat(q, language, source === "document" ? doc : {});
      setMsgs((m) => [...m, { role: "bot", text: r.answer, sources: r.sources || [], confident: r.confident !== false, from: source }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "bot", text: e.message, sources: [], confident: false, failed: true }]);
    } finally {
      setBusy(false);
    }
  }

  const badge = (m) =>
    !m.confident ? ["badge medium", "Not sure"] :
    m.from === "document" ? ["badge low", "From your document"] : ["badge low", "From official sources"];

  return (
    <div className="chat">
      {demo ? (
        <p className="hint">Demo mode: these answers are samples. Switch to Live to ask about your own document.</p>
      ) : hasDoc ? (
        <div className="source-pick" role="group" aria-label="What to ask about">
          <button className={source === "document" ? "chip on" : "chip"} aria-pressed={source === "document"} onClick={() => setPref("document")}>My document</button>
          <button className={source === "official" ? "chip on" : "chip"} aria-pressed={source === "official"} onClick={() => setPref("official")}>Official rights sources</button>
          <p className="hint">
            {source === "document"
              ? `Answers come only from ${docLabel}. For visa or rights questions, choose Official rights sources.`
              : "Answers come only from the reviewed official sources, not from your document."}
          </p>
        </div>
      ) : (
        <p className="hint">Answers come from the reviewed official sources.</p>
      )}

      <div className="log" ref={logRef} aria-live="polite">
        {msgs.length === 0 && (
          <div className="suggest">
            <p className="empty">Ask a question. If the assistant cannot support an answer, it will say it is not sure.</p>
            {SUGGESTIONS[demo ? "official" : source].map((s) => (
              <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
            ))}
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.role} ${m.failed ? "failed" : ""}`}>
            {m.role === "bot" && (
              <div className="msg-head">
                <LogoMark size={18} />
                {!m.failed && <span className={badge(m)[0]}>{badge(m)[1]}</span>}
              </div>
            )}
            {parseAnswer(m.text).map((para, pi) => (
              <p key={pi}>
                {para.map((line, li) => (
                  <span key={li}>
                    {li > 0 && <br />}
                    {line.map((seg, si) => (seg.bold ? <strong key={si}>{seg.text}</strong> : seg.text))}
                  </span>
                ))}
              </p>
            ))}
            {m.sources?.length > 0 && (
              <div className="refs">
                <p className="refs-label">References</p>
                <ul>{m.sources.map((s, k) => <Reference key={k} s={s} onCite={onCite} />)}</ul>
              </div>
            )}
            {m.role === "bot" && !m.confident && !m.failed && (
              <p className="hint">Please talk to a licensed attorney or legal aid organization before acting on this.</p>
            )}
          </div>
        ))}
        {busy && <p className="empty">{source === "document" && hasDoc ? "Reading your document..." : "Looking through official sources..."}</p>}
      </div>

      <div className="ask">
        <label htmlFor="q" className="sr">Your question</label>
        <input id="q" value={input} placeholder="Type your question" onChange={(e) => setInput(e.target.value)}
               onKeyDown={(e) => e.key === "Enter" && send(input)} />
        <button className="btn primary" onClick={() => send(input)} disabled={busy || !input.trim()} aria-label="Ask">
          <Icon name="send" />
        </button>
      </div>
    </div>
  );
}
