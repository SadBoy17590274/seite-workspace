export function Topbar() {
  return (
    <header className="topbar">
      <div className="brand" aria-label="seite.">
        <span className="brand__mark" aria-hidden="true">
          <span />
          <span />
        </span>
        <span className="brand__name">
          seite<span className="brand__dot">.</span>
        </span>
      </div>
      <div className="save-state" title="Alle Änderungen bleiben auf diesem Gerät.">
        <span className="save-state__dot" aria-hidden="true" />
        Lokal gespeichert
      </div>
    </header>
  );
}
