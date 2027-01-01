import { expect, test } from "vitest";
import {
  activeGoals,
  balancesOf,
  budgetStatus,
  budgetsIn,
  type Expense,
  type Goal,
  goalStatus,
  type Ledger,
  walletBalance,
} from "./ledger";
import { sampleLedger } from "./sample";

const dollars = (amount: number) => amount / 100;

test("matches the balances on the design canvas", () => {
  const ledger = sampleLedger();
  const { total } = balancesOf(ledger);
  expect(Object.values(total).map(dollars)).toEqual([4325, 723, 1500, 2102]);
  expect(Object.values(walletBalance(ledger, "main")).map(dollars)).toEqual([2400, 380, 400, 1620]);
  expect(Object.values(walletBalance(ledger, "second")).map(dollars)).toEqual([
    1650, 248, 1100, 302,
  ]);

  const food = budgetStatus(ledger, "food", "2027-01");
  expect([food.setAside, food.spent, food.left].map(dollars)).toEqual([600, 222, 378]);

  const laptop = goalStatus(ledger, activeGoals(ledger)[0] as Goal);
  expect(dollars(laptop.held)).toBe(900);
  expect(dollars(laptop.remaining)).toBe(600);
  expect(laptop.reached).toBe(false);
});

test("an overspent share reserves nothing, and the other shares keep theirs", () => {
  const ledger = sampleLedger();
  const over: Ledger = {
    ...ledger,
    records: [...ledger.records, { ...(ledger.records[0] as Expense), id: "x", amount: 222_00 }],
  };
  // Main Bank's share is $12 over, which came out of free money there.
  expect(dollars(walletBalance(over, "main").free)).toBe(1608);
  expect(dollars(budgetStatus(over, "food", "2027-01").left)).toBe(156);
  expect(walletBalance(over, "second")).toEqual(walletBalance(ledger, "second"));
});

test("a transfer takes the amount and fee from the sender only", () => {
  const ledger = sampleLedger();
  const next: Ledger = {
    ...ledger,
    records: [
      ...ledger.records,
      {
        id: "t",
        type: "transfer",
        date: "2027-01-09",
        createdAt: 1,
        walletId: "second",
        toWalletId: "cash",
        amount: 60_00,
        fee: 1_00,
        note: "",
      },
    ],
  };
  expect(dollars(walletBalance(next, "second").balance)).toBe(1589);
  expect(dollars(walletBalance(next, "cash").balance)).toBe(240);
});

test("a leftover stays reserved in the next month", () => {
  const ledger = sampleLedger();
  expect(budgetStatus(ledger, "food", "2027-02").setAside).toBe(0);
  expect(dollars(balancesOf(ledger).total.budgeted)).toBe(723);
});

test("a budget for one month is not listed in the next", () => {
  const ledger = sampleLedger();
  ledger.budgets = ledger.budgets.map((b) => (b.id === "fun" ? { ...b, repeats: false } : b));
  expect(budgetsIn(ledger, "2027-01").map((b) => b.id)).toContain("fun");
  expect(budgetsIn(ledger, "2027-02").map((b) => b.id)).toEqual(["food", "bills", "transport"]);
});

test("deleted wallets don't count", () => {
  const ledger = sampleLedger();
  ledger.wallets = ledger.wallets.map((w) => (w.id === "cash" ? { ...w, deletedAt: "x" } : w));
  expect(dollars(balancesOf(ledger).total.balance)).toBe(4145);
});
