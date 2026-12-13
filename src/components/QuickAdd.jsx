import { useMemo, useRef, useState } from "react";
import { parseEntry } from "../lib/parse.js";
import { egp } from "../lib/format.js";

const REASONS = ["متأخر", "لبان", "مش مركز", "واجب", "غياب", "كلام"];

export default function QuickAdd({ onAdd }) {
  const [value, setValue] = useState("");
  const inputRef = useRef(null);
  const parsed = useMemo(() => parseEntry(value), [value]);
  const typed = value.trim().length > 0;
  const canAdd = typed && parsed.ok;

  function submit(event) {
    event.preventDefault();
    if (!canAdd) return;
    onAdd(parsed);
    setValue("");
    inputRef.current?.focus();
  }

  function appendReason(reason) {
    setValue((current) => (current.trim() ? `${current.trim()} ${reason}` : reason));
    inputRef.current?.focus();
  }

  return (
    <>
      <form className="quick-add" onSubmit={submit}>
        <input
          ref={inputRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          type="text"
          dir="auto"
          enterKeyHint="done"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="مالك 5 متأخر"
          aria-label="Add a fine: name, amount, reason"
        />
        <button type="submit" disabled={!canAdd}>
          Add
        </button>
      </form>

      <div className="preview" aria-live="polite">
        {!typed ? (
          <span className="preview-chip is-empty">name · amount · reason</span>
        ) : (
          <>
            <span className={`preview-chip ${parsed.ok ? "" : "is-empty"}`}>
              <span>Name</span>
              {parsed.ok ? parsed.name : "—"}
            </span>
            <span className={`preview-chip ${parsed.ok ? "" : "is-empty"}`}>
              <span>Amount</span>
              {parsed.ok ? egp(parsed.amount) : "—"}
            </span>
            <span className={`preview-chip ${parsed.ok ? "" : "is-empty"}`}>
              <span>Reason</span>
              {parsed.ok ? parsed.reason || "no reason" : "—"}
            </span>
            {parsed.ok && parsed.paid ? (
              <span className="preview-chip">
                <span>Status</span>
                paid
              </span>
            ) : null}
          </>
        )}
      </div>

      {typed && !parsed.ok ? <p className="preview-error">{parsed.error}</p> : null}

      <div className="reason-chips" aria-label="Quick reasons">
        {REASONS.map((reason) => (
          <button key={reason} type="button" onClick={() => appendReason(reason)}>
            {reason}
          </button>
        ))}
      </div>
    </>
  );
}
