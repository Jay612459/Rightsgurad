import { useRef, useState } from "react";
import { chat } from "../api.js";
import { demoChat } from "../demo.js";

const SUGGESTIONS = {
  official: ["Can I work off campus on an F-1 visa?", "Is this non-compete enforceable?", "What if I am pressured to sign a contract today?"],
  document: ["What are the deadlines in this document?", "What are the penalties if I break it?", "What is the title of this document?"],
};
// Document citations come back with a placeholder link such as "#document-citation-1".
const isDocSource = (s) => (s.url || "").startsWith("#");

export default function ChatPanel({ language, demo, document: doc }) {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [pref, setPref] = useState(null);
  const endRef = useRef(null);

  const hasDoc = !demo && Boolean(doc.pdf || doc.text.trim());
  const source = hasDoc && pref !== "official" ? "document" : "official";
  const docLabel = doc.pdf ? doc.pdf.name : `your pasted text (${doc.text.trim().length.toLocaleString()} characters)`;

  async function send(question) {
    const q = question.trim();
    if (!q || busy) return;
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setBusy(true);
    try {
      const r = demo
        ? await demoChat(q, language)
        : await chat(q, language, source === "document" ? doc : {});
      setMsgs((m) => [...m, {
        role: "bot", text: r.answer, sources: r.sources || [], confident: r.confident !== false,
        from: source,
      }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "bot", text: e.message, sources: [], confident: false, failed: true }]);
    } finally {
      setBusy(false);
      setTimeout(() => endRef.current?.scrollIntoView({ block: "nearest" }), 50);
    }
  }

  const badge = (m) =>
    !m.confident ? ["badge medium", "Not sure"] :
    m.from === "document" ? ["badge low", "From your document"] : ["badge low", "Based on official sources"];

  return (
    <div className="chat">
      {demo ? (
        <p className="hint">Demo mode: these answers are samples. Turn off demo mode to ask about your own document.</p>
      ) : hasDoc ? (
        <div className="source-pick" role="group" aria-label="What to ask about">
          <button className={source === "document" ? "chip on" : "chip"} onClick={() => setPref("document")}>My document</button>
          <button className={source === "official" ? "chip on" : "chip"} onClick={() => setPref("official")}>Official rights sources</button>
          <p className="hint">
            {source === "document"
              ? `Answers come only from ${docLabel}. For visa or rights questions, switch to Official rights sources.`
              : "Answers come only from the reviewed official sources, not from your document."}
          </p>
        </div>
      ) : (
        <p className="hint">No document added. Answers come from the reviewed official sources. Add a document on the left to ask about it.</p>
      )}
      {msgs.length === 0 && (
        <div className="suggest">
          <p className="empty">If the assistant cannot support an answer, it will say it is not sure.</p>
          {SUGGESTIONS[demo ? "official" : source].map((s) => (
            <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
          ))}
        </div>
      )}
      <div className="log" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.role} ${m.failed ? "failed" : ""}`}>
            {m.role === "bot" && !m.failed && <span className={badge(m)[0]}>{badge(m)[1]}</span>}
            <p>{m.text}</p>
            {m.sources?.length > 0 && (
              <ul className="sources">
                {m.sources.map((s, k) => (
                  <li key={k}>
                    {isDocSource(s) ? <span>{s.title}</span> : <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>}
                    {s.date && <span className="cat"> ({s.date})</span>}
                  </li>
                ))}
              </ul>
            )}
            {m.role === "bot" && !m.confident && !m.failed && (
              <p className="hint">Please talk to a licensed attorney or legal aid organization before acting on this.</p>
            )}
          </div>
        ))}
        {busy && <p className="empty">{source === "document" && hasDoc ? "Reading your document..." : "Looking through official sources..."}</p>}
        <div ref={endRef} />
      </div>
      <div className="ask">
        <label htmlFor="q" className="sr">Your question</label>
        <input
          id="q" value={input} placeholder="Type your question"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
        />
        <button className="primary" onClick={() => send(input)} disabled={busy || !input.trim()}>Ask</button>
      </div>
    </div>
  );
}
