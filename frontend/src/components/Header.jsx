import Logo from "./Logo.jsx";
import Icon from "./Icons.jsx";

export default function Header({ demo, setDemo, conn, onCheck, hasDoc, onReset, apiBase, theme, setTheme }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a
          className="logo-link" href="/" aria-label="RightsGuard home"
          onClick={(e) => { e.preventDefault(); if (hasDoc) onReset(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        >
          <Logo />
        </a>
        {!hasDoc && (
          <nav className="mainnav" aria-label="Sections">
            <a href="#how">How it works</a>
            <a href="#cover">What we cover</a>
          </nav>
        )}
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
          <button
            className="icon-btn"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            title={theme === "dark" ? "Light theme" : "Dark theme"}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
          </button>
          {!hasDoc && <a className="btn cta" href="#upload">Try it now</a>}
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
