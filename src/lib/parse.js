// One-line entry parsing.
//
//   "مالك 5 متأخر"            -> { name: "مالك", amount: 5, reason: "متأخر" }
//   "مالك متولي ٥ متأخر"      -> name "مالك متولي", amount 5
//   "سارة خمسه وعشرين غياب"   -> amount 25
//   "يوسف خمسة دفع"           -> paid: true
//
// Written for what he actually types in class: Arabic names, Latin digits,
// Arabic-Indic digits (٥) and number words (خمسة، خمسة وعشرين، مية).

const DIGITS = {
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
};

export function toLatinDigits(text) {
  return String(text ?? "").replace(/[٠-٩۰-۹]/g, (d) => DIGITS[d] || d);
}

// Fold a word for lookups only. What he typed is what gets saved.
function fold(word) {
  return toLatinDigits(word)
    .replace(/[\u064B-\u0652\u0670\u0640\u200e\u200f]/g, "")
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ئ/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .toLowerCase();
}

const NUM_WORDS = {
  واحد: 1,
  واحده: 1,
  اتنين: 2,
  اثنين: 2,
  تنين: 2,
  تلاته: 3,
  ثلاثه: 3,
  اربع: 4,
  اربعه: 4,
  خمس: 5,
  خمسه: 5,
  ست: 6,
  سته: 6,
  سبع: 7,
  سبعه: 7,
  تمانيه: 8,
  ثمانيه: 8,
  تمنيه: 8,
  تسع: 9,
  تسعه: 9,
  عشر: 10,
  عشره: 10,
  حداشر: 11,
  احداشر: 11,
  اتناشر: 12,
  اثناشر: 12,
  تلاتاشر: 13,
  ثلاثاشر: 13,
  اربعتاشر: 14,
  خمستاشر: 15,
  ستاشر: 16,
  سبعتاشر: 17,
  تمنتاشر: 18,
  تسعتاشر: 19,
  عشرين: 20,
  تلاتين: 30,
  ثلاثين: 30,
  اربعين: 40,
  خمسين: 50,
  ستين: 60,
  سبعين: 70,
  تمانين: 80,
  ثمانين: 80,
  تسعين: 90,
  ميه: 100,
  مائه: 100,
  ميتين: 200,
  متين: 200,
  الف: 1000,
  الفين: 2000,
  الاف: 1000,
};

const PAID_WORDS = new Set(["دفع", "مدفوع", "paid"]);
const REASON_WORDS = new Set([
  "متاخر",
  "لبان",
  "غياب",
  "واجب",
  "كلام",
  "نوم",
  "موبايل",
  "مركز",
  "مش",
]);
const CURRENCY_TAIL = /(ج\.?م|جنيه|جنيها|ج|egp|le|l\.e|£)$/i;
// A currency word standing on its own is not part of the reason.
const CURRENCY_WORDS = new Set([
  "جنيه",
  "جنيها",
  "جنيهات",
  "ج.م",
  "جم",
  "ج",
  "egp",
  "le",
  "l.e",
  "£",
  "pound",
  "pounds",
]);

// "خمسه وعشرين" is 25: units then tens, both added. Returns null when the
// token at `start` is not a number word.
function readNumberPhrase(keys, start) {
  const first = keys[start];
  const lead = first.startsWith("و") && first.length > 1 ? first.slice(1) : first;
  if (!(lead in NUM_WORDS)) return null;

  let value = NUM_WORDS[lead];
  let count = 1;
  let i = start + 1;
  while (i < keys.length) {
    const key = keys[i];
    const part = key.startsWith("و") && key.length > 1 ? key.slice(1) : key;
    if (!(part in NUM_WORDS)) break;
    value += NUM_WORDS[part];
    count += 1;
    i += 1;
  }
  return { value, count };
}

function trimToken(token) {
  return token.replace(/^[.,!?;:"'«»“”()\[\]]+/, "").replace(/[.,!?;:"'«»“”()\[\]]+$/, "");
}

export function parseAmountInput(raw) {
  const text = toLatinDigits(raw).replace(/,/g, "").trim();
  if (!/^\d+(\.\d+)?$/.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

export function parseEntry(raw) {
  const text = toLatinDigits(String(raw ?? "")).trim();
  if (!text) {
    return { ok: false, error: "Type a name, an amount and a reason." };
  }

  const tokens = text
    .split(/\s+/)
    .map(trimToken)
    .filter((token) => token && !/^[-–—:|,،]+$/.test(token));

  if (!tokens.length) {
    return { ok: false, error: "Type a name, an amount and a reason." };
  }

  const words = tokens.filter((token) => !CURRENCY_WORDS.has(fold(token)));
  if (!words.length) {
    return { ok: false, error: "Type a name, an amount and a reason." };
  }

  const keys = words.map(fold);
  let amount = null;
  let amountStart = -1;
  let amountCount = 0;

  for (let i = 0; i < words.length; i += 1) {
    let token = words[i];
    if (/\d/.test(token)) token = token.replace(CURRENCY_TAIL, "");
    const digits = toLatinDigits(token).replace(/,/g, "");

    if (/^\d+(\.\d+)?$/.test(digits)) {
      amount = Number(digits);
      amountStart = i;
      amountCount = 1;
      break;
    }

    const phrase = readNumberPhrase(keys, i);
    if (phrase) {
      amount = phrase.value;
      amountStart = i;
      amountCount = phrase.count;
      break;
    }
  }

  if (amount === null) {
    return { ok: false, error: "No amount in that line. Add one like 5 or خمسة." };
  }
  if (!(amount > 0)) {
    return { ok: false, error: "The amount has to be more than zero." };
  }
  if (amount > 1000000) {
    return { ok: false, error: "That amount looks too big." };
  }

  let paid = false;
  const keep = (token) => {
    if (PAID_WORDS.has(fold(token))) {
      paid = true;
      return false;
    }
    return true;
  };

  const before = words.slice(0, amountStart).filter(keep);
  const after = words.slice(amountStart + amountCount).filter(keep);

  let nameTokens = before;
  let reasonTokens = after;

  // Amount first ("5 مالك متأخر"): the next word is the name.
  if (!nameTokens.length && reasonTokens.length) {
    nameTokens = [reasonTokens[0]];
    reasonTokens = reasonTokens.slice(1);
  }

  if (!nameTokens.length) {
    return { ok: false, error: "Start the line with a name." };
  }
  if (nameTokens.length === 1 && REASON_WORDS.has(fold(nameTokens[0]))) {
    return { ok: false, error: "Start the line with a name." };
  }

  return {
    ok: true,
    name: nameTokens.join(" "),
    amount,
    reason: reasonTokens.join(" "),
    paid,
  };
}
