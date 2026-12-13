import { useState } from "react";
import "./FineCard.css";
import { money, when } from "../lib/format.js";

export default function FineCard({ entry, onTogglePaid, onEdit, onDelete }) {
  const [armed, setArmed] = useState(false);

  return (
    <li className={`fine-card ${entry.paid ? "is-paid" : ""}`}>
      <div className="fine-top">
        <span className="fine-badge">{entry.reason || "fine"}</span>
        <span className={`fine-status ${entry.paid ? "paid" : "due"}`}>
          {entry.paid ? "Paid" : "Unpaid"}
        </span>
      </div>

      <div className="fine-row">
        <div>
          <h3 className="fine-name" dir="auto">
            {entry.name}
          </h3>
          <p className="fine-meta">
            Added {when(entry.createdAt)}
            {entry.paid && entry.paidAt ? ` · Paid ${when(entry.paidAt)}` : ""}
          </p>
        </div>
        <p className="fine-amount">
          {money(entry.amount)}
          <span>EGP</span>
        </p>
      </div>

      <div className="fine-actions">
        <button
          type="button"
          className="fine-button"
          onClick={() => onTogglePaid(entry.id, !entry.paid)}
        >
          {entry.paid ? "Mark unpaid" : "Mark paid"}
        </button>
        <button type="button" className="fine-edit" onClick={() => onEdit(entry.id)}>
          Edit
        </button>
        <button
          type="button"
          className={`fine-delete ${armed ? "is-armed" : ""}`}
          onClick={() => {
            if (!armed) {
              setArmed(true);
              return;
            }
            onDelete(entry.id);
          }}
          onBlur={() => setArmed(false)}
        >
          {armed ? "Tap to delete" : "Delete"}
        </button>
      </div>
    </li>
  );
}
