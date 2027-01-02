import { expect, test } from "vitest";
import { addBudget, deleteBudget, editBudget, fundBudget, scaleSplit } from "./budgets";
import { budgetStatus, budgetsIn, walletBalance } from "./ledger";
import { assertSound, Refusal } from "./rules";
import { sampleLedger } from "./sample";

const month = "2027-01";
const input = { name: " Health ", amount: 100_00, repeats: true, leftover: "roll" as const };

test("adds a budget and funds it from several wallets", () => {
  const added = addBudget(sampleLedger(), "health", input, month);
  const ledger = fundBudget(
    added,
    "health",
    month,
    { main: 60_00, cash: 40_00, second: 0 },
    { repeat: true },
  );

  expect(budgetStatus(ledger, "health", month).setAside).toBe(100_00);
  expect(walletBalance(ledger, "main").free).toBe(1560_00);
  expect(budgetsIn(ledger, month).at(-1)).toMatchObject({
    name: "Health",
    split: { main: 60_00, cash: 40_00 },
  });
});

test("can't set aside more than is free", () => {
  const ledger = fundBudget(sampleLedger(), "food", month, { cash: 141_00 }, { repeat: false });
  expect(() => assertSound(ledger)).toThrow(Refusal);
});

test("takes back only what isn't spent", () => {
  const ledger = fundBudget(sampleLedger(), "food", month, { main: 0 }, { repeat: false });
  expect(budgetStatus(ledger, "food", month).wallets.get("main")).toEqual({
    setAside: 150_00,
    spent: 150_00,
  });
  expect(walletBalance(ledger, "main").free).toBe(1830_00);
  // The usual split is untouched.
  expect(ledger.budgets[0]?.split).toEqual({ main: 360_00, second: 240_00 });
});

test("a new amount scales the split without losing cents", () => {
  expect(scaleSplit({ a: 1_00, b: 1_00, c: 1_00 }, 3_00, 10_00)).toEqual({
    a: 3_33,
    b: 3_33,
    c: 3_34,
  });
  const ledger = editBudget(sampleLedger(), "food", { ...input, amount: 300_00 }, month);
  expect(ledger.budgets[0]?.split).toEqual({ main: 180_00, second: 120_00 });
  expect(budgetStatus(ledger, "food", month).setAside).toBe(600_00);
});

test("a budget that stops repeating leaves after this month", () => {
  const ledger = editBudget(sampleLedger(), "fun", { ...input, repeats: false }, "2027-02");
  expect(budgetsIn(ledger, "2027-02").some(({ id }) => id === "fun")).toBe(true);
  expect(budgetsIn(ledger, "2027-03").some(({ id }) => id === "fun")).toBe(false);
});

test("deleting frees the money, even after an old expense goes away", () => {
  const ledger = deleteBudget(sampleLedger(), "food", "2027-01-12");
  expect(walletBalance(ledger, "main").free).toBe(1830_00);
  expect(walletBalance(ledger, "second").free).toBe(470_00);

  const without = { ...ledger, records: ledger.records.filter(({ id }) => id !== "r1") };
  expect(walletBalance(without, "main")).toMatchObject({ budgeted: 170_00, free: 1980_00 });
});

test("a one-time budget always returns its leftover", () => {
  const added = addBudget(sampleLedger(), "trip", { ...input, repeats: false }, month);
  expect(added.budgets.at(-1)?.leftover).toBe("return");
  const edited = editBudget(sampleLedger(), "fun", { ...input, repeats: false }, month);
  expect(edited.budgets.find(({ id }) => id === "fun")?.leftover).toBe("return");
});

test("repeating a split of nothing means no split", () => {
  const ledger = fundBudget(sampleLedger(), "fun", month, { second: 0 }, { repeat: true });
  expect(ledger.budgets.find(({ id }) => id === "fun")?.split).toBeUndefined();
});
