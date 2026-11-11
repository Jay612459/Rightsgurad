import { useRef, useState } from "react";
import { chat } from "../api.js";
import { demoChat } from "../demo.js";

const SUGGESTIONS = [
  "Can I work off campus on an F-1 visa?",
  "What if my employer pressures me to sign today?",
  "Is this non-compete enforceable?",
];

export default function ChatPanel({ language, demo }) {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  async function send(question) {
    const q = question.trim();
    if (!q || busy) return;
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setBusy(true);
    try {
      const r = demo ? await demoChat(q, language) : await chat(q, language);
      setMsgs((m) => [...m, { role: "bot", text: r.answer, sources: r.sources || [], confident: r.confident !== false }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "bot", text: `Something went wrong: ${e.message}`, sources: [], confident: false, failed: true }]);
    } finally {
      setBusy(false);
      setTimeout(() => endRef.current?.scrollIntoView({ block: "nearest" }), 50);
    }
  }

  return (
    <div className="chat">
      {msgs.length === 0 && (
        <div className="suggest">
          <p className="empty">Ask about your rights. Answers come from cited official sources. If the assistant is not sure, it will say so.</p>
          {SUGGESTIONS.map((s) => (
            <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
          ))}
        </div>
      )}
      <div className="log" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.role === "bot" && !m.failed && (
              <span className={m.confident ? "badge low" : "badge medium"}>
                {m.confident ? "Based on official sources" : "Not sure"}
              </span>
            )}
            <p>{m.text}</p>
            {m.sources?.length > 0 && (
              <ul className="sources">
                {m.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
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
        {busy && <p className="empty">Looking through official sources...</p>}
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
