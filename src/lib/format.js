const AMOUNT = new Intl.NumberFormat("en-EG", {
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export function money(value) {
  const number = Number(value);
  return AMOUNT.format(Number.isFinite(number) ? number : 0);
}

export function egp(value) {
  return `${money(value)} EGP`;
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function clockTime(iso) {
  const date = new Date(iso);
  return date.toLocaleTimeString("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

// "Today 4:52 pm" / "Yesterday 9:10 am" / "12 Dec 4:52 pm"
export function when(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (isSameDay(date, now)) return `Today ${clockTime(iso)}`;
  if (isSameDay(date, yesterday)) return `Yesterday ${clockTime(iso)}`;

  const day = date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return `${day} ${clockTime(iso)}`;
}

export function dayAndTime(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return `${day}, ${clockTime(iso)}`;
}

export function todayLabel() {
  return new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" in local time.
export function toLocalInput(iso) {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

export function fromLocalInput(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
