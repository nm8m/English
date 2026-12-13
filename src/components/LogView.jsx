import { egp, dayAndTime } from "../lib/format.js";

const FIELD_LABELS = {
  name: "name",
  amount: "amount",
  reason: "reason",
  createdAt: "date added",
  paidAt: "payment date",
  paid: "status",
};

function value(field, raw) {
  if (raw === null || raw === undefined || raw === "") return "—";
  if (field === "amount") return egp(raw);
  if (field === "createdAt" || field === "paidAt") return dayAndTime(raw);
  if (field === "paid") return raw ? "paid" : "unpaid";
  return String(raw);
}

function describe(item) {
  switch (item.action) {
    case "created":
      return (
        <>
          Added <bdi>{item.name}</bdi> · {egp(item.amount)}
          {item.reason ? <> (<bdi>{item.reason}</bdi>)</> : ""}
        </>
      );
    case "paid":
      return (
        <>
          Collected {egp(item.amount)} from <bdi>{item.name}</bdi>
        </>
      );
    case "unpaid":
      return (
        <>
          Marked <bdi>{item.name}</bdi> unpaid again · {egp(item.amount)}
        </>
      );
    case "edited":
      return (
        <>
          Edited <bdi>{item.name}</bdi>:{" "}
          {(item.changes || [])
            .map(
              (change) =>
                `${FIELD_LABELS[change.field] || change.field} ${value(
                change.field,
                change.from,
              )} → ${value(change.field, change.to)}`,
            )
            .join(", ")}
        </>
      );
    case "deleted":
      return (
        <>
          Deleted <bdi>{item.name}</bdi> · {egp(item.amount)}
        </>
      );
    case "restored":
      return (
        <>
          Restored <bdi>{item.name}</bdi> · {egp(item.amount)}
        </>
      );
    default:
      return <>{item.action}</>;
  }
}

export default function LogView({ log }) {
  if (!log.length) {
    return <p className="empty-state">Nothing logged yet. Every add, edit and payment lands here.</p>;
  }

  return (
    <ul className="log-list">
      {log.map((item) => (
        <li key={item.id} className="log-item">
          <span className={`log-dot ${item.action}`} aria-hidden="true" />
          <div>
            <p className="log-text">{describe(item)}</p>
            <p className="log-ts">{dayAndTime(item.ts)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
