import "./App.css";
import { useEffect, useMemo, useRef, useState } from "react";
import useTheme from "./useTheme.js";
import { clearState, emptyState, loadState, makeLog, normalizeState, saveState, uid } from "./lib/store.js";
import { dayAndTime, egp, todayLabel, when } from "./lib/format.js";
import BalanceCard from "./components/BalanceCard.jsx";
import QuickAdd from "./components/QuickAdd.jsx";
import FineCard from "./components/FineCard.jsx";
import EditSheet from "./components/EditSheet.jsx";
import LogView from "./components/LogView.jsx";
import StudentsView from "./components/StudentsView.jsx";
import MenuSheet from "./components/MenuSheet.jsx";
import Toast from "./components/Toast.jsx";

const TABS = [
  { id: "ledger", label: "Fines" },
  { id: "students", label: "Students" },
  { id: "log", label: "Log" },
];

const FILTERS = [
  { id: "all", label: "All" },
  { id: "unpaid", label: "Unpaid" },
  { id: "paid", label: "Paid" },
];

function stamp() {
  const date = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function download(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function App() {
  const [theme, setTheme] = useTheme();
  const [state, setState] = useState(loadState);
  const [tab, setTab] = useState("ledger");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  function notify(message, action) {
    clearTimeout(toastTimer.current);
    setToast({ id: uid(), message, action });
    toastTimer.current = setTimeout(() => setToast(null), action ? 7000 : 3000);
  }

  function addEntry(parsed) {
    const entry = {
      id: uid(),
      name: parsed.name,
      amount: parsed.amount,
      reason: parsed.reason,
      createdAt: new Date().toISOString(),
      paid: parsed.paid,
      paidAt: parsed.paid ? new Date().toISOString() : null,
    };
    setState((current) => ({
      entries: [entry, ...current.entries],
      log: [makeLog("created", entry), ...current.log],
    }));
    notify(`Added ${entry.name} · ${egp(entry.amount)}`);
  }

  function setPaid(id, paid) {
    setState((current) => {
      const entry = current.entries.find((item) => item.id === id);
      if (!entry) return current;
      const paidAt = paid ? new Date().toISOString() : null;
      const next = { ...entry, paid, paidAt };
      return {
        entries: current.entries.map((item) => (item.id === id ? next : item)),
        log: [
          makeLog(paid ? "paid" : "unpaid", next, {
            changes: [{ field: "paidAt", from: entry.paidAt, to: paidAt }],
          }),
          ...current.log,
        ],
      };
    });
    notify(paid ? "Marked paid" : "Marked unpaid");
  }

  function saveEntry(id, patch) {
    setState((current) => {
      const entry = current.entries.find((item) => item.id === id);
      if (!entry) return current;

      const next = { ...entry };
      const changes = [];
      for (const field of ["name", "amount", "reason", "createdAt", "paid", "paidAt"]) {
        if (patch[field] === undefined) continue;
        const same =
          field === "amount" ? Number(entry[field]) === Number(patch[field]) : entry[field] === patch[field];
        if (same) continue;
        changes.push({ field, from: entry[field], to: patch[field] });
        next[field] = patch[field];
      }
      if (!changes.length) return current;

      return {
        entries: current.entries.map((item) => (item.id === id ? next : item)),
        log: [makeLog("edited", next, { changes }), ...current.log],
      };
    });
    setEditingId(null);
    notify("Entry updated");
  }

  function deleteEntry(id) {
    const index = state.entries.findIndex((item) => item.id === id);
    if (index < 0) return;
    const entry = state.entries[index];

    setState((current) => ({
      entries: current.entries.filter((item) => item.id !== id),
      log: [makeLog("deleted", entry), ...current.log],
    }));
    setEditingId(null);
    notify(`Deleted ${entry.name} · ${egp(entry.amount)}`, {
      label: "Undo",
      run: () => {
        setState((current) => {
          const entries = [...current.entries];
          entries.splice(Math.min(index, entries.length), 0, entry);
          return { entries, log: [makeLog("restored", entry), ...current.log] };
        });
        notify("Restored");
      },
    });
  }

  function clearAll() {
    const backup = state;
    setState(emptyState());
    clearState();
    setMenuOpen(false);
    notify("Everything cleared", {
      label: "Undo",
      run: () => setState(backup),
    });
  }

  function summaryText() {
    const paidTotal = state.entries
      .filter((entry) => entry.paid)
      .reduce((sum, entry) => sum + entry.amount, 0);
    const dueTotal = state.entries
      .filter((entry) => !entry.paid)
      .reduce((sum, entry) => sum + entry.amount, 0);

    const lines = [
      `English class fines — ${todayLabel()}`,
      `In hand: ${egp(paidTotal)} · Outstanding: ${egp(dueTotal)} · Total: ${egp(
        paidTotal + dueTotal,
      )}`,
    ];

    const unpaid = state.entries.filter((entry) => !entry.paid);
    const paid = state.entries.filter((entry) => entry.paid);

    if (unpaid.length) {
      lines.push("", "Unpaid:");
      for (const entry of unpaid) {
        lines.push(
          `- ${entry.name} — ${egp(entry.amount)}${entry.reason ? ` (${entry.reason})` : ""}, added ${when(
            entry.createdAt,
          )}`,
        );
      }
    }
    if (paid.length) {
      lines.push("", "Paid:");
      for (const entry of paid) {
        lines.push(
          `- ${entry.name} — ${egp(entry.amount)}${entry.reason ? ` (${entry.reason})` : ""}${
            entry.paidAt ? `, paid ${when(entry.paidAt)}` : ""
          }`,
        );
      }
    }
    return lines.join("\n");
  }

  async function copySummary() {
    const text = summaryText();
    try {
      await navigator.clipboard.writeText(text);
      notify("Summary copied");
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        notify("Summary copied");
      } catch {
        notify("Copying isn't allowed here. Use the spreadsheet export.");
      }
      area.remove();
    }
    setMenuOpen(false);
  }

  function exportCsv() {
    const rows = [["Name", "Reason", "Amount (EGP)", "Added", "Status", "Paid at"]];
    for (const entry of state.entries) {
      rows.push([
        entry.name,
        entry.reason,
        String(entry.amount),
        dayAndTime(entry.createdAt),
        entry.paid ? "Paid" : "Unpaid",
        entry.paidAt ? dayAndTime(entry.paidAt) : "",
      ]);
    }
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    download(`english-fines-${stamp()}.csv`, csv, "text/csv;charset=utf-8");
    setMenuOpen(false);
    notify("Spreadsheet saved");
  }

  function saveBackup() {
    download(
      `english-fines-backup-${stamp()}.json`,
      JSON.stringify(state, null, 2),
      "application/json",
    );
    setMenuOpen(false);
    notify("Backup saved");
  }

  async function restoreBackup(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const next = normalizeState(data);
      if (!next) throw new Error("bad file");
      setState(next);
      setMenuOpen(false);
      notify("Backup restored");
    } catch {
      notify("That file isn't a fines backup");
    }
  }

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return state.entries.filter((entry) => {
      if (status === "paid" && !entry.paid) return false;
      if (status === "unpaid" && entry.paid) return false;
      if (
        needle &&
        !entry.name.toLowerCase().includes(needle) &&
        !entry.reason.toLowerCase().includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [state.entries, status, query]);

  const editing = state.entries.find((entry) => entry.id === editingId) || null;

  return (
    <div className="container">
      <div className="theme-controls">
        <button type="button" className="menu-toggle" onClick={() => setMenuOpen(true)}>
          Options
        </button>
        <button
          type="button"
          className="theme-toggle"
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          aria-pressed={theme === "dark"}
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>
      </div>

      <header>
        <h1>Fines</h1>
        <p>Type a name, the amount, then the reason. The rest is automatic.</p>
      </header>

      <BalanceCard entries={state.entries} />

      <QuickAdd onAdd={addEntry} />

      <nav className="tabs" role="tablist" aria-label="Views">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`tab ${tab === item.id ? "is-on" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === "ledger" ? (
        <main>
          {state.entries.length > 0 ? (
            <div className="ledger-tools">
              <div className="filter-row" role="group" aria-label="Filter by status">
                {FILTERS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`filter ${status === item.id ? "is-on" : ""}`}
                    aria-pressed={status === item.id}
                    onClick={() => setStatus(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <input
                className="search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search a name"
                aria-label="Search fines by name or reason"
              />
            </div>
          ) : null}

          {state.entries.length === 0 ? (
            <p className="empty-state">
              No fines yet. Add the first one above, like «مالك 5 متأخر».
            </p>
          ) : visible.length === 0 ? (
            <p className="empty-state">Nothing matches that filter.</p>
          ) : (
            <ul className="fine-list">
              {visible.map((entry) => (
                <FineCard
                  key={entry.id}
                  entry={entry}
                  onTogglePaid={setPaid}
                  onEdit={setEditingId}
                  onDelete={deleteEntry}
                />
              ))}
            </ul>
          )}
        </main>
      ) : null}

      {tab === "students" ? (
        <main>
          <StudentsView
            entries={state.entries}
            onPick={(name) => {
              setQuery(name);
              setStatus("all");
              setTab("ledger");
            }}
          />
        </main>
      ) : null}

      {tab === "log" ? (
        <main>
          <LogView log={state.log} />
        </main>
      ) : null}

      <p className="foot-note">
        Saved in this browser on this phone. Options → Save a backup before clearing browser data.
      </p>

      {editing ? (
        <EditSheet
          entry={editing}
          onSave={saveEntry}
          onDelete={deleteEntry}
          onClose={() => setEditingId(null)}
        />
      ) : null}

      {menuOpen ? (
        <MenuSheet
          theme={theme}
          onTheme={() => setTheme(theme === "light" ? "dark" : "light")}
          onCopy={copySummary}
          onCsv={exportCsv}
          onBackup={saveBackup}
          onRestore={restoreBackup}
          onClear={clearAll}
          onClose={() => setMenuOpen(false)}
        />
      ) : null}

      <Toast toast={toast} onDone={() => setToast(null)} />
    </div>
  );
}
