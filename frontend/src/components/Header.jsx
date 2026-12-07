import Logo from "./Logo.jsx";
import Icon from "./Icons.jsx";

export default function Header({ demo, setDemo, conn, onCheck, hasDoc, onReset, apiBase }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Logo />
        <div className="topbar-actions">
          <div className="seg" role="group" aria-label="Data source">
            <button className={demo ? "on" : ""} aria-pressed={demo} onClick={() => setDemo(true)}>Demo</button>
            <button className={!demo ? "on" : ""} aria-pressed={!demo} onClick={() => setDemo(false)}>Live</button>
          </div>
          {!demo && (
            <button className={`conn ${conn}`} onClick={onCheck} title={`Back end: ${apiBase}. Click to check again.`}>
              <span className="dot" aria-hidden="true" />
              {conn === "ok" ? "Connected" : conn === "checking" ? "Checking..." : conn === "down" ? "Not reachable" : "Check connection"}
            </button>
          )}
          {hasDoc && (
            <button className="btn" onClick={onReset}>
              <Icon name="reset" size={16} /> New document
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
