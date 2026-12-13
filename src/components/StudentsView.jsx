import { egp } from "../lib/format.js";

export default function StudentsView({ entries, onPick }) {
  const byName = new Map();

  for (const entry of entries) {
    const key = entry.name.trim().replace(/\s+/g, " ").toLowerCase();
    if (!key) continue;
    const row = byName.get(key) || {
      name: entry.name.trim().replace(/\s+/g, " "),
      count: 0,
      paid: 0,
      due: 0,
    };
    row.count += 1;
    if (entry.paid) row.paid += entry.amount;
    else row.due += entry.amount;
    byName.set(key, row);
  }

  const rows = [...byName.values()].sort(
    (a, b) => b.due - a.due || b.paid + b.due - (a.paid + a.due) || a.name.localeCompare(b.name),
  );

  if (!rows.length) {
    return <p className="empty-state">No students yet. Each name you type shows up here.</p>;
  }

  return (
    <div className="student-list">
      {rows.map((row) => (
        <button
          key={row.name}
          type="button"
          className="student-row"
          onClick={() => onPick(row.name)}
        >
          <div>
            <p className="student-name" dir="auto">
              {row.name}
            </p>
            <p className="student-sub">
              {row.count} {row.count === 1 ? "fine" : "fines"}
            </p>
          </div>
          <div className="student-totals">
            <p className={`student-due ${row.due > 0 ? "" : "is-clear"}`}>
              {row.due > 0 ? `${egp(row.due)} owed` : "All paid"}
            </p>
            {row.paid > 0 ? <p className="student-paid">{egp(row.paid)} paid</p> : null}
          </div>
        </button>
      ))}
    </div>
  );
}
