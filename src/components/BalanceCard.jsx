import { egp, money } from "../lib/format.js";

export default function BalanceCard({ entries }) {
  const paid = entries
    .filter((entry) => entry.paid)
    .reduce((sum, entry) => sum + entry.amount, 0);
  const due = entries
    .filter((entry) => !entry.paid)
    .reduce((sum, entry) => sum + entry.amount, 0);
  const total = paid + due;
  const share = total > 0 ? Math.round((paid / total) * 100) : 0;

  return (
    <section className="balance-card" aria-label="Money in hand">
      <p className="balance-label">In hand</p>
      <p className="balance-amount">
        {money(paid)}
        <span className="balance-unit">EGP</span>
      </p>
      <div
        className="balance-bar"
        role="img"
        aria-label={`${share}% of the total fines collected`}
      >
        {share > 0 ? <span style={{ width: `${share}%` }} /> : null}
      </div>
      <dl className="balance-stats">
        <div>
          <dt>Outstanding</dt>
          <dd>{egp(due)}</dd>
        </div>
        <div>
          <dt>Total fined</dt>
          <dd>{egp(total)}</dd>
        </div>
        <div>
          <dt>Entries</dt>
          <dd>{entries.length}</dd>
        </div>
      </dl>
    </section>
  );
}
