import assert from "node:assert/strict";
import { parseEntry, parseAmountInput } from "../src/lib/parse.js";

const cases = [
  ["مالك 5 متأخر", { name: "مالك", amount: 5, reason: "متأخر", paid: false }],
  ["مالك متولي 5 متأخر", { name: "مالك متولي", amount: 5, reason: "متأخر" }],
  ["مالك متولي ٥ متأخر", { name: "مالك متولي", amount: 5, reason: "متأخر" }],
  ["سارة خمسه وعشرين غياب", { name: "سارة", amount: 25, reason: "غياب" }],
  ["احمد خمسة لبان", { name: "احمد", amount: 5, reason: "لبان" }],
  ["منى 7.5 واجب", { name: "منى", amount: 7.5, reason: "واجب" }],
  ["عمر 5ج كلام", { name: "عمر", amount: 5, reason: "كلام" }],
  ["نور 10 جنيه مش مركز", { name: "نور", amount: 10, reason: "مش مركز" }],
  ["خمسة مالك متأخر", { name: "مالك", amount: 5, reason: "متأخر" }],
  ["مالك - 5 - متأخر", { name: "مالك", amount: 5, reason: "متأخر" }],
  ["يوسف خمسة دفع", { name: "يوسف", amount: 5, reason: "", paid: true }],
  ["مي 12 متأخر دفع", { name: "مي", amount: 12, reason: "متأخر", paid: true }],
  ["  علي   15   متأخر  ", { name: "علي", amount: 15, reason: "متأخر" }],
  ["هدى 1,000 متأخر", { name: "هدى", amount: 1000, reason: "متأخر" }],
];

for (const [input, expected] of cases) {
  const result = parseEntry(input);
  assert.equal(result.ok, true, `expected ok for ${input}`);
  for (const [key, value] of Object.entries(expected)) {
    assert.equal(result[key], value, `${input} -> ${key}`);
  }
}

const failures = ["", "مالك", "5 متأخر", "مالك 0 متأخر"];
for (const input of failures) {
  assert.equal(parseEntry(input).ok, false, `expected failure for ${input}`);
}

assert.equal(parseAmountInput("٥"), 5);
assert.equal(parseAmountInput("12.5"), 12.5);
assert.equal(parseAmountInput("abc"), null);

console.log(`parse: ${cases.length} cases + ${failures.length} rejections passed`);
