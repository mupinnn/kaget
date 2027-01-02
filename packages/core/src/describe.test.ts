import { expect, test } from "vitest";
import {
  balanceAround,
  effectOn,
  monthTotals,
  recordsOf,
  recordTitle,
  searchText,
  spendingOf,
} from "./describe";
import type { Adjustment, Expense, Transfer } from "./ledger";
import { sampleLedger } from "./sample";

const ledger = sampleLedger();
const base = { date: "2027-01-09", createdAt: 0, note: "" };
const transfer: Transfer = {
  ...base,
  id: "t",
  type: "transfer",
  walletId: "second",
  toWalletId: "cash",
  amount: 60_00,
  fee: 1_00,
};

test("names expenses after the place, note or budget", () => {
  const expense: Expense = { ...base, id: "e", type: "expense", walletId: "main", amount: 1 };
  expect(recordTitle(ledger, expense)).toBe("Expense");
  expect(recordTitle(ledger, { ...expense, budgetId: "food" })).toBe("Food");
  expect(recordTitle(ledger, { ...expense, budgetId: "food", note: "Lunch" })).toBe("Lunch");
  expect(recordTitle(ledger, { ...expense, note: "Weekend", place: "City Mart" })).toBe(
    "City Mart",
  );
});

test("a transfer counts for both wallets", () => {
  expect(recordTitle(ledger, transfer)).toBe("Second Bank → Cash");
  expect(effectOn(transfer, "second")).toBe(-61_00);
  expect(effectOn(transfer, "cash")).toBe(60_00);
  const next = { ...ledger, records: [...ledger.records, transfer] };
  expect(recordsOf(next, "cash").map((record) => record.id)).toEqual(["t", "r4"]);
});

test("adds up a month", () => {
  const next = { ...ledger, records: [...ledger.records, transfer] };
  expect(monthTotals(next, "2027-01")).toEqual({
    expenses: 1177_00,
    income: 0,
    transfers: 60_00,
    fees: 1_00,
    adjustments: 0,
  });
  expect(monthTotals(next, "2027-02").expenses).toBe(0);
  expect(spendingOf(ledger, "food", "2027-01").map(({ record }) => record.id)).toEqual([
    "r2",
    "r1",
  ]);
});

test("search finds items, budgets and wallets", () => {
  const split: Expense = {
    ...base,
    id: "s",
    type: "expense",
    walletId: "main",
    amount: 3,
    place: "City Mart",
    items: [{ id: "i", name: "Soap", amount: 3, budgetId: "fun" }],
  };
  expect(searchText(ledger, split)).toContain("soap");
  expect(searchText(ledger, split)).toContain("fun");
  expect(searchText(ledger, transfer)).toContain("cash");
});

test("shows a wallet before and after a correction, in the order of the records", () => {
  const fix: Adjustment = {
    ...base,
    id: "fix",
    type: "adjustment",
    walletId: "cash",
    amount: -3_00,
  };
  const next = { ...ledger, records: [...ledger.records, fix] };
  expect(balanceAround(next, fix)).toEqual({ before: 180_00, after: 177_00 });

  // Saved later for an earlier date, so it comes first. A later one the same day doesn't count.
  const early = { ...transfer, id: "early", date: "2027-01-02", createdAt: 9 };
  const late = { ...transfer, id: "late", createdAt: 9 };
  const more = { ...next, records: [...next.records, late, early] };
  expect(balanceAround(more, fix)).toEqual({ before: 240_00, after: 237_00 });
});
