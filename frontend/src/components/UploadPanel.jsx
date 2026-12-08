import { useRef, useState } from "react";
import Icon from "./Icons.jsx";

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

// Start screen: shown until a document is loaded.
export default function UploadPanel({ language, setLanguage, busy, notice, dragging, onFile, onSample, onPaste }) {
  const input = useRef(null);
  const [pasted, setPasted] = useState("");

  return (
    <section className="start" aria-labelledby="start-h">
      <h1 id="start-h">Know what you are signing.</h1>
      <p className="lede">
        Upload a lease, job offer, or NDA. RightsGuard highlights the clauses that matter, explains them in your
        language, and shows exactly where each one appears.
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

      <p className="fine">RightsGuard does not store your documents. It explains agreements and is not legal advice.</p>
    </section>
  );
}
