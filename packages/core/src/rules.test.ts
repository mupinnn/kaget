import { describe, expect, test } from "vitest";
import type { Expense } from "./ledger";
import { assertSound, checkExpense, Refusal, takeFrom } from "./rules";
import { sampleLedger } from "./sample";

const expense = (walletId: string, dollars: number, budgetId?: string): Expense => ({
  id: "new",
  type: "expense",
  date: "2027-01-12",
  createdAt: 1,
  walletId,
  budgetId,
  amount: dollars * 100,
  note: "",
});

describe("checkExpense", () => {
  const ledger = sampleLedger();

  test("uses the budget's share first", () => {
    expect(checkExpense(ledger, expense("main", 210, "food"))).toEqual({ status: "ok", over: 0 });
  });

  test("takes the rest from free money", () => {
    expect(checkExpense(ledger, expense("main", 222, "food"))).toEqual({
      status: "ok",
      over: 12_00,
    });
  });

  test("uses only free money in a wallet the budget has nothing in", () => {
    expect(checkExpense(ledger, expense("cash", 100, "food"))).toEqual({
      status: "ok",
      over: 100_00,
    });
  });

  test("offers budgets when an expense without one needs more than free money", () => {
    expect(checkExpense(ledger, expense("second", 400))).toEqual({
      status: "cover",
      short: 98_00,
      options: [
        { budgetId: "food", available: 168_00 },
        { budgetId: "fun", available: 80_00 },
      ],
    });
  });

  test("offers the other budgets to an expense that has one", () => {
    // Food has $168 there and $302 is free.
    expect(checkExpense(ledger, expense("second", 500, "food"))).toEqual({
      status: "cover",
      short: 30_00,
      options: [{ budgetId: "fun", available: 80_00 }],
    });
  });

  test("never uses goal money", () => {
    expect(checkExpense(ledger, expense("second", 600))).toMatchObject({
      status: "blocked",
      short: 50_00,
      before: { free: 302_00, budgeted: 248_00, locked: 1100_00 },
    });
  });
});

test("takes money in the order it was picked", () => {
  const options = [
    { id: "food", available: 60 },
    { id: "fun", available: 80 },
  ];
  expect(takeFrom(options, 98)).toMatchObject({
    taken: [{ amount: 60 }, { amount: 38 }],
    short: 0,
  });
  expect(takeFrom([], 98).short).toBe(98);
});

test("refuses a ledger with less than nothing free", () => {
  const ledger = sampleLedger();
  expect(() => assertSound(ledger)).not.toThrow();
  ledger.wallets = ledger.wallets.map((w) => ({ ...w, opening: w.opening - 41_00 }));
  expect(() => assertSound({ ...ledger })).toThrow(Refusal);
});
