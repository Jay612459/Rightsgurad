const LANGUAGES = ["English", "Spanish", "Vietnamese", "Nepali", "Hindi", "Chinese", "Arabic"];

export default function UploadPanel({ text, setText, language, setLanguage, onAnalyze, loading, onSample, demo }) {
  function onFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!/\.(txt|md)$/i.test(file.name)) {
      alert("For now, upload a .txt file or paste the text. PDF support is coming.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setText(String(reader.result));
    reader.readAsText(file);
  }

  return (
    <div className="upload">
      <label htmlFor="agreement">Paste your agreement</label>
      <textarea
        id="agreement"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste the text of an NDA, lease, or job offer here."
      />
      <div className="controls">
        <label className="file">
          Load a .txt file
          <input type="file" accept=".txt,.md" onChange={onFile} />
        </label>
        <button onClick={onSample}>Use sample NDA</button>
        <label htmlFor="lang">Explain in</label>
        <select id="lang" value={language} onChange={(e) => setLanguage(e.target.value)}>
          {LANGUAGES.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <button className="primary" onClick={onAnalyze} disabled={loading || text.trim().length < 50}>
          {loading ? "Analyzing..." : "Analyze agreement"}
        </button>
      </div>
      {demo && language !== "English" && language !== "Spanish" && (
        <p className="hint">Demo mode explains in English and Spanish only. Other languages need the back end.</p>
      )}
      {text.trim().length > 0 && text.trim().length < 50 && (
        <p className="hint">Add a little more text so there is something to analyze.</p>
      )}
    </div>
  );
}
