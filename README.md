# Fines

A fines tracker for the English class, built in the style of the `tasko` repo.

Type one line and the app works it out:

```
مالك 5 متأخر
مالك متولي ٥ متأخر
سارة خمسه وعشرين غياب
يوسف خمسة دفع
```

- **Name** comes first, then the **amount**, then the **reason** (anything after the amount).
- Amounts can be Latin digits (`5`), Arabic-Indic digits (`٥`), or words (`خمسة`, `خمسة وعشرين`, `مية`).
- Add `دفع` to the line to file the entry as already paid.
- A preview above the Add button shows exactly how the line was read before it is saved.

## What it does

- **In hand** — how much money you are holding, plus outstanding and total fines, and how many entries.
- **Paid / unpaid** per entry, with the date and time it was added and the date and time it was paid.
- **Edit** anything on an entry: name, amount, reason, date added, paid status and payment date.
- **Log** — every add, edit, payment, deletion and restore, with the old and new value of each changed field.
- **Students** — totals per person; tap one to see only that person's entries.
- **Options** — copy a summary for the teacher, export a CSV, save or restore a JSON backup, clear everything.

Everything is saved in the browser on the device you use (`localStorage`), so it works offline. Use Options → Save a backup before clearing browser data or switching phones.

## Run it

```bash
npm start
```

That installs the packages the first time and serves the app at http://localhost:5173. After the first run, `npm run dev` is enough.

```bash
npm test     # the one-line parser
npm run build
```

## Stack

React 19, Vite 8, plain CSS. No other dependencies.
