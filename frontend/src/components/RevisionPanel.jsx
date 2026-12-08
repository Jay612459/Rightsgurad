import { useState } from "react";
import { revise } from "../api.js";

export default function RevisionPanel({ text, pageStarts = [], language, demo, acceptedRevision, onAccept }) {
  const [instruction, setInstruction] = useState("");
  const [proposal, setProposal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function previewRevision() {
    if (!instruction.trim() || busy) return;
    setBusy(true);
    setError("");
    setProposal(null);
    onAccept(null);
    try {
      const result = await revise(text, instruction, language, pageStarts);
      if (!result || typeof result.revision !== "string") throw new Error("The server returned an empty revision.");
      setProposal(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="revision-panel" aria-label="Revise document">
      <p className="hint">Describe the wording change you want. RightsGuard will return a complete draft for review. The uploaded original stays unchanged.</p>
      {demo && <p className="hint">Revision is available in Live mode.</p>}
      <label htmlFor="revision-instruction">Revision request</label>
      <textarea
        id="revision-instruction" className="revision-input" value={instruction}
        onChange={(e) => setInstruction(e.target.value)}
        placeholder="For example: make Section 4 easier to understand while keeping the 30-day notice period."
      />
      <button className="btn primary" onClick={previewRevision} disabled={demo || busy || !instruction.trim()}>
        {busy ? "Preparing preview..." : "Preview revision"}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
      {proposal !== null && (
        <div className="revision-result">
          <h3>Revision coverage</h3>
          <p className="hint">Checked {proposal.coverage?.pages_sections_checked?.length || 0} page or section batches; found {proposal.coverage?.locations_found || 0} locations; changed {proposal.coverage?.locations_changed || 0}.</p>
          {proposal.follow_up && <p className="error" role="alert">Please clarify before relying on this draft: {proposal.follow_up}</p>}
          {(proposal.coverage?.skipped || []).map((item, i) => (
            <p className="hint" key={i}>Skipped {item.location || "location"}: {item.reason}</p>
          ))}
          <h3>Complete draft preview</h3>
          {(proposal.changes || []).map((change, i) => (
            <div className="revision-change" key={`${change.start}-${i}`}>
              <strong>{change.location}</strong>
              <p><b>Original:</b> {change.source_text}</p>
              <p><b>Proposed:</b> {change.replacement}</p>
            </div>
          ))}
          <textarea className="revision-preview" aria-label="Complete suggested draft preview" readOnly value={proposal.revision} />
          <p className="hint">Review every change before using it. Accepting stores a separate draft in this session; it does not replace the uploaded original.</p>
          <button className="btn" disabled={Boolean(proposal.follow_up || (proposal.coverage?.skipped || []).length)} onClick={() => onAccept(proposal.revision)}>
            {acceptedRevision === proposal.revision ? "Accepted as separate draft" : "Accept as separate draft"}
          </button>
        </div>
      )}
      {acceptedRevision !== null && (
        <p className="hint" role="status">A separate draft is accepted for this session. The Original view still contains the uploaded text.</p>
      )}
    </section>
  );
}
