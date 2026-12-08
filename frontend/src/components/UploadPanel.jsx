import { useRef, useState } from "react";
import Icon from "./Icons.jsx";
import { LogoMark } from "./Logo.jsx";

// Gemini's documented text-response languages. Keep option values as language
// codes so the API receives an unambiguous target; labels stay readable.
export const LANGUAGES = [
  ["af", "Afrikaans"], ["sq", "Albanian"], ["am", "Amharic"], ["ar", "Arabic"],
  ["hy", "Armenian"], ["as", "Assamese"], ["az", "Azerbaijani"], ["eu", "Basque"],
  ["be", "Belarusian"], ["bn", "Bengali"], ["bs", "Bosnian"], ["bg", "Bulgarian"],
  ["ca", "Catalan"], ["ceb", "Cebuano"], ["zh", "Chinese (Simplified or Traditional)"],
  ["co", "Corsican"], ["hr", "Croatian"], ["cs", "Czech"], ["da", "Danish"],
  ["dv", "Dhivehi"], ["nl", "Dutch"], ["en", "English"], ["eo", "Esperanto"],
  ["et", "Estonian"], ["fil", "Filipino (Tagalog)"], ["fi", "Finnish"], ["fr", "French"],
  ["fy", "Frisian"], ["gl", "Galician"], ["ka", "Georgian"], ["de", "German"],
  ["el", "Greek"], ["gu", "Gujarati"], ["ht", "Haitian Creole"], ["ha", "Hausa"],
  ["haw", "Hawaiian"], ["iw", "Hebrew"], ["hi", "Hindi"], ["hmn", "Hmong"],
  ["hu", "Hungarian"], ["is", "Icelandic"], ["ig", "Igbo"], ["id", "Indonesian"],
  ["ga", "Irish"], ["it", "Italian"], ["ja", "Japanese"], ["jv", "Javanese"],
  ["kn", "Kannada"], ["kk", "Kazakh"], ["km", "Khmer"], ["ko", "Korean"],
  ["kri", "Krio"], ["ku", "Kurdish"], ["ky", "Kyrgyz"], ["lo", "Lao"],
  ["la", "Latin"], ["lv", "Latvian"], ["lt", "Lithuanian"], ["lb", "Luxembourgish"],
  ["mk", "Macedonian"], ["mg", "Malagasy"], ["ms", "Malay"], ["ml", "Malayalam"],
  ["mt", "Maltese"], ["mi", "Māori"], ["mr", "Marathi"], ["mni-Mtei", "Meiteilon (Manipuri)"],
  ["mn", "Mongolian"], ["my", "Myanmar (Burmese)"], ["ne", "Nepali"], ["no", "Norwegian"],
  ["ny", "Nyanja (Chichewa)"], ["or", "Odia (Oriya)"], ["ps", "Pashto"], ["fa", "Persian"],
  ["pl", "Polish"], ["pt", "Portuguese"], ["pa", "Punjabi"], ["ro", "Romanian"],
  ["ru", "Russian"], ["sm", "Samoan"], ["gd", "Scots Gaelic"], ["sr", "Serbian"],
  ["st", "Sesotho"], ["sn", "Shona"], ["sd", "Sindhi"], ["si", "Sinhala (Sinhalese)"],
  ["sk", "Slovak"], ["sl", "Slovenian"], ["so", "Somali"], ["es", "Spanish"],
  ["su", "Sundanese"], ["sw", "Swahili"], ["sv", "Swedish"], ["tg", "Tajik"],
  ["ta", "Tamil"], ["te", "Telugu"], ["th", "Thai"], ["tr", "Turkish"],
  ["uk", "Ukrainian"], ["ur", "Urdu"], ["ug", "Uyghur"], ["uz", "Uzbek"],
  ["vi", "Vietnamese"], ["cy", "Welsh"], ["xh", "Xhosa"], ["yi", "Yiddish"],
  ["yo", "Yoruba"], ["zu", "Zulu"],
];

const TRUST = [
  { icon: "shield", text: "Answers cite the document or an official source" },
  { icon: "marker", text: "Highlights exact text, never paraphrased quotes" },
  { icon: "globe", text: `Explained in ${LANGUAGES.length} languages` },
  { icon: "info", text: "Says \"I'm not sure\" when evidence is weak" },
];

const COVER = [
  { icon: "file", title: "NDAs", text: "Confidentiality scope, duration, and what you are allowed to disclose.", sample: true },
  { icon: "clauses", title: "Leases", text: "Deposits, fees, entry rules, and what happens if you move out early." },
  { icon: "chat", title: "Job offers", text: "Non-competes, IP assignment, notice periods, and at-will terms." },
  { icon: "globe", title: "F-1 student rights", text: "Ask about work authorization and status, answered from official sources." },
];

const STEPS = [
  { n: 1, title: "Upload", text: "Drop in a PDF or text file, or paste the text. Nothing is stored." },
  { n: 2, title: "Review", text: "See risky clauses highlighted in your document, highest risk first, with a plain explanation." },
  { n: 3, title: "Ask", text: "Ask questions and get cited answers. Click a reference to jump to the passage." },
];

const FAQ = [
  { q: "Is this legal advice?", a: "No. RightsGuard explains documents in plain language and is not a law firm. For decisions about your situation, talk to a licensed attorney or a legal aid organization." },
  { q: "What happens to my document?", a: "RightsGuard does not keep your documents. In Live mode the text is sent to the AI service to produce the explanation. Demo mode runs on a built-in sample and sends nothing." },
  { q: "Which files work?", a: "PDFs with selectable text (up to 20 MB), plain text, and Markdown, or paste the text. Scanned PDFs are not supported yet." },
  { q: "Can the answers be wrong?", a: "Yes. That is why highlights must match the document's exact text, answers show their sources, and RightsGuard says it is not sure when the evidence is weak. Always check important points yourself." },
];

// Start screen: shown until a document is loaded.
export default function UploadPanel({ language, setLanguage, busy, notice, dragging, onFile, onSample, onPaste }) {
  const input = useRef(null);
  const [pasted, setPasted] = useState("");
  const choose = () => input.current && input.current.click();

  return (
    <div className="landing">
      <section className="hero" aria-labelledby="start-h">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="kicker">Plain-language help for leases, job offers, and NDAs</span>
            <h1 id="start-h">Understand your contract. <span className="soft">Before you sign it.</span></h1>
            <p className="lede">
              Upload an agreement. RightsGuard highlights the clauses that matter, explains them in your language,
              and shows exactly where each one appears.
            </p>
            <div className="hero-cta">
              <button className="btn primary lg" onClick={choose} disabled={busy}>
                <Icon name="upload" size={18} /> {busy ? "Reading your PDF..." : "Upload a document"}
              </button>
              <button className="btn ghost lg" onClick={onSample} disabled={busy}>Try the sample NDA</button>
            </div>
            <dl className="stats">
              <div><dt>No account</dt><dd>Start right away</dd></div>
              <div><dt>{LANGUAGES.length} languages</dt><dd>Explanations and translation</dd></div>
              <div><dt>20 MB</dt><dd>Maximum PDF size</dd></div>
            </dl>
          </div>

          <figure className="mock" aria-label="Example of reviewed clauses with explanations">
            <div className="mock-card">
              <div className="mock-head"><span>Sample NDA · Northwind Labs</span><span>Reviewed</span></div>
              <div className="mock-row">
                <span className="mock-num">2</span>
                <div className="mock-text">
                  <h4>Non-compete</h4>
                  <p>For 24 months after employment ends, Employee <mark>shall not work for, advise, or own any interest in any business that competes with the Company</mark> anywhere in the United States.</p>
                </div>
                <div className="mock-note">
                  <span className="mock-label">High risk</span>
                  <p>You could not work for a competitor anywhere in the US for 2 years.</p>
                </div>
              </div>
              <div className="mock-row">
                <span className="mock-num">4</span>
                <div className="mock-text">
                  <h4>Liquidated damages</h4>
                  <p>If Employee breaches this Agreement, <mark>Employee shall pay the Company $50,000 for each breach</mark>, plus the Company's legal fees.</p>
                </div>
                <div className="mock-note">
                  <span className="mock-label">High risk</span>
                  <p>You would owe $50,000 each time, plus their lawyer costs.</p>
                </div>
              </div>
            </div>
            <figcaption>Illustrative example</figcaption>
          </figure>
        </div>
      </section>

      <section className="trustbar" aria-label="What makes RightsGuard different">
        <ul>
          {TRUST.map((t) => (
            <li key={t.text}><Icon name={t.icon} size={20} /><span>{t.text}</span></li>
          ))}
        </ul>
      </section>

      <section className="section" id="upload" aria-labelledby="upload-h">
        <div className="section-inner narrow">
          <h2 id="upload-h">Start with your document</h2>
          <p className="section-sub">Your file is read in your browser. Pick the language you want explanations in.</p>
          <div className={`dropzone ${dragging ? "over" : ""}`}>
            <span className="dz-icon"><Icon name="upload" size={28} /></span>
            <p className="dz-title">{busy ? "Reading your PDF..." : "Drag a document here"}</p>
            <p className="dz-sub">PDF with selectable text, .txt, or .md</p>
            <div className="dz-actions">
              <button className="btn primary" onClick={choose} disabled={busy}>Choose a file</button>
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
              {LANGUAGES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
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
        </div>
      </section>

      <section className="section alt" id="cover" aria-labelledby="cover-h">
        <div className="section-inner">
          <h2 id="cover-h">What RightsGuard covers</h2>
          <p className="section-sub">Built for the agreements students and newcomers sign most often.</p>
          <ul className="cards four">
            {COVER.map((c) => (
              <li key={c.title} className="card">
                <span className="card-icon"><Icon name={c.icon} size={22} /></span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                {c.sample
                  ? <button className="link-btn" onClick={onSample} disabled={busy}>Try the sample</button>
                  : <a className="link-btn" href="#upload">Upload yours</a>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="how" aria-labelledby="how-h">
        <div className="section-inner">
          <h2 id="how-h">How it works</h2>
          <ol className="cards three steps">
            {STEPS.map((s) => (
              <li key={s.n} className="card">
                <span className="step-n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section alt" id="faq" aria-labelledby="faq-h">
        <div className="section-inner narrow">
          <h2 id="faq-h">Good to know</h2>
          <div className="faq">
            {FAQ.map((f) => (
              <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
        </div>
      </section>

      <section className="closing" aria-labelledby="close-h">
        <div className="closing-inner">
          <h2 id="close-h">Read before you sign.</h2>
          <p>Upload your agreement and see what it says in plain language.</p>
          <button className="btn primary lg" onClick={choose} disabled={busy}>
            <Icon name="upload" size={18} /> Upload a document
          </button>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-brand"><LogoMark size={28} /> RightsGuard</span>
          <p>
            RightsGuard explains documents and is not a law firm. It does not provide legal advice or create an
            attorney-client relationship. For decisions about your case, talk to a licensed attorney or a legal aid
            organization. RightsGuard does not store your documents.
          </p>
        </div>
      </footer>
    </div>
  );
}
