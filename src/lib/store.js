const KEY = "englishFines.v1";
const LOG_LIMIT = 500;

export function uid() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function emptyState() {
  return { entries: [], log: [] };
}

function cleanEntry(entry) {
  if (!entry || typeof entry !== "object") return null;
  const amount = Number(entry.amount);
  if (!entry.id || !entry.name || !Number.isFinite(amount)) return null;
  return {
    id: String(entry.id),
    name: String(entry.name),
    amount,
    reason: String(entry.reason || ""),
    createdAt: entry.createdAt || new Date().toISOString(),
    paid: Boolean(entry.paid),
    paidAt: entry.paidAt || null,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const data = JSON.parse(raw);
    const entries = Array.isArray(data.entries)
      ? data.entries.map(cleanEntry).filter(Boolean)
      : [];
    const log = Array.isArray(data.log) ? data.log.filter(Boolean) : [];
    return { entries, log };
  } catch {
    return emptyState();
  }
}

export function normalizeState(data) {
  if (!data || typeof data !== "object" || !Array.isArray(data.entries)) return null;
  return {
    entries: data.entries.map(cleanEntry).filter(Boolean),
    log: Array.isArray(data.log) ? data.log.filter(Boolean) : [],
  };
}

export function saveState(state) {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ entries: state.entries, log: state.log.slice(0, LOG_LIMIT) }),
    );
  } catch {
    // Storage full or blocked (private mode). The session still works.
  }
}

export function makeLog(action, entry, extra = {}) {
  return {
    id: uid(),
    ts: new Date().toISOString(),
    action,
    entryId: entry.id,
    name: entry.name,
    amount: entry.amount,
    reason: entry.reason || "",
    ...extra,
  };
}

export function clearState() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
