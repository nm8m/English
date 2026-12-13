import { useEffect, useRef } from "react";

export default function MenuSheet({ theme, onTheme, onCopy, onCsv, onBackup, onRestore, onClear, onClose }) {
  const fileRef = useRef(null);

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="sheet-backdrop" role="presentation" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Options"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-head">
          <h2>Options</h2>
          <button type="button" className="sheet-close" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="menu-list">
          <button type="button" className="menu-item" onClick={onTheme}>
            <span>Appearance</span>
            <small>{theme === "dark" ? "Dark" : "Light"} · tap to switch</small>
          </button>
          <button type="button" className="menu-item" onClick={onCopy}>
            <span>Copy a summary</span>
            <small>for the teacher</small>
          </button>
          <button type="button" className="menu-item" onClick={onCsv}>
            <span>Export a spreadsheet</span>
            <small>CSV file</small>
          </button>
          <button type="button" className="menu-item" onClick={onBackup}>
            <span>Save a backup</span>
            <small>JSON file</small>
          </button>
          <button type="button" className="menu-item" onClick={() => fileRef.current?.click()}>
            <span>Restore a backup</span>
            <small>choose a file</small>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={onRestore}
          />
          <button type="button" className="menu-item" onClick={onClear}>
            <span>Clear everything</span>
            <small>keeps a backup option</small>
          </button>
        </div>
      </div>
    </div>
  );
}
