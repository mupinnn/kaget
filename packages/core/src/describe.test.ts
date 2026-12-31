import { expect, test } from "vitest";
import { effectOn, recordsOf, recordTitle } from "./describe";
import type { Expense, Transfer } from "./ledger";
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
