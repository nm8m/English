import { useEffect, useState } from "react";
import { fromLocalInput, toLocalInput } from "../lib/format.js";
import { parseAmountInput } from "../lib/parse.js";

export default function EditSheet({ entry, onSave, onDelete, onClose }) {
  const [name, setName] = useState(entry.name);
  const [amount, setAmount] = useState(String(entry.amount));
  const [reason, setReason] = useState(entry.reason);
  const initialCreated = toLocalInput(entry.createdAt);
  const initialPaid = entry.paidAt ? toLocalInput(entry.paidAt) : "";
  const [createdAt, setCreatedAt] = useState(initialCreated);
  const [paid, setPaid] = useState(entry.paid);
  const [paidAt, setPaidAt] = useState(initialPaid || toLocalInput(new Date().toISOString()));
  const [armed, setArmed] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function save(event) {
    event.preventDefault();
    const cleanName = name.trim();
    const parsedAmount = parseAmountInput(amount);
    if (!cleanName) {
      setError("The name can't be empty.");
      return;
    }
    if (parsedAmount === null || !(parsedAmount > 0)) {
      setError("Put an amount above zero.");
      return;
    }
    // Only send what he actually changed, so the log never records a date he
    // left alone (the minute-precision input would otherwise look like an edit).
    const patch = { name: cleanName, amount: parsedAmount, reason: reason.trim() };
    if (createdAt !== initialCreated) patch.createdAt = fromLocalInput(createdAt) || entry.createdAt;
    if (paid !== entry.paid) patch.paid = paid;
    if (paid && (!entry.paid || paidAt !== initialPaid)) {
      patch.paidAt = fromLocalInput(paidAt) || new Date().toISOString();
    }
    if (!paid && entry.paid) patch.paidAt = null;
    onSave(entry.id, patch);
  }

  return (
    <div className="sheet-backdrop" role="presentation" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`Edit ${entry.name}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-head">
          <h2>Edit entry</h2>
          <button type="button" className="sheet-close" onClick={onClose}>
            Close
          </button>
        </div>

        <form onSubmit={save}>
          <div className="field">
            <label htmlFor="edit-name">Name</label>
            <input
              id="edit-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              type="text"
              dir="auto"
              autoComplete="off"
            />
          </div>

          <div className="field-row">
            <div className="field" style={{ flex: "0 0 104px" }}>
              <label htmlFor="edit-amount">Amount</label>
              <input
                id="edit-amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                type="text"
                inputMode="decimal"
                autoComplete="off"
              />
            </div>
            <div className="field" style={{ flex: 1, minWidth: 0 }}>
              <label htmlFor="edit-created">Date added</label>
              <input
                id="edit-created"
                value={createdAt}
                onChange={(event) => setCreatedAt(event.target.value)}
                type="datetime-local"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="edit-reason">Reason</label>
            <input
              id="edit-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              type="text"
              dir="auto"
              placeholder="متأخر، لبان، مش مركز…"
              autoComplete="off"
            />
          </div>

          <div className="field">
            <label htmlFor="edit-paid">
              <input
                id="edit-paid"
                type="checkbox"
                checked={paid}
                onChange={(event) => setPaid(event.target.checked)}
                style={{ width: 18, height: 18, marginRight: 8, verticalAlign: "middle" }}
              />
              Paid
            </label>
            {paid ? (
              <input
                value={paidAt}
                onChange={(event) => setPaidAt(event.target.value)}
                type="datetime-local"
                aria-label="Payment date"
              />
            ) : null}
          </div>

          {error ? <p className="preview-error">{error}</p> : null}

          <div className="sheet-actions">
            <button type="submit" className="primary">
              Save
            </button>
            <button type="button" className="ghost" onClick={onClose}>
              Cancel
            </button>
          </div>
          <div className="sheet-actions">
            <button
              type="button"
              className="danger"
              onClick={() => {
                if (!armed) {
                  setArmed(true);
                  return;
                }
                onDelete(entry.id);
              }}
            >
              {armed ? "Tap again to delete" : "Delete this entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
