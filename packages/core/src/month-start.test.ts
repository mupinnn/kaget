import { expect, test } from "vitest";
import { editBudget, fundBudget } from "./budgets";
import { addToGoal } from "./goals";
import { budgetStatus, budgetsIn, goalStatus, type Ledger, walletBalance } from "./ledger";
import {
  leftovers,
  needsMonthStart,
  planFill,
  resolveShortfalls,
  settleLeftovers,
  shortfalls,
  startMonth,
} from "./month-start";
import { assertSound } from "./rules";
import { sampleLedger } from "./sample";

const feb = "2027-02";
const date = "2027-02-01";
const setAside = (ledger: Ledger, id: string) => budgetStatus(ledger, id, feb).setAside;
const start = (ledger = sampleLedger()) => startMonth(ledger, feb, date);

test("fills budgets, then goals, as far as free money goes, once", () => {
  const goal = addToGoal(
    sampleLedger(),
    "laptop",
    { main: 100_00 },
    { repeat: true, date: "2027-01-12" },
  );
  const ledger = start(goal);
  assertSound(ledger);
  // Second Bank had $302 free: all $240 of Food, but only $62 of the $200 for Fun.
  expect(setAside(ledger, "food")).toBe(600_00);
  expect(setAside(ledger, "fun")).toBe(62_00);
  expect(walletBalance(ledger, "second").free).toBe(0);
  // Main Bank: $1,520 minus $360 and $950, then the goal's $100.
  expect(walletBalance(ledger, "main").free).toBe(110_00);
  expect(shortfalls(ledger, feb).map(({ id, walletId, short }) => [id, walletId, short])).toEqual([
    ["transport", "ewallet", 35_00],
    ["fun", "second", 138_00],
  ]);

  expect(startMonth(ledger, feb, date)).toBe(ledger);
  expect(needsMonthStart(ledger, "2027-01")).toBe(false);
});

test("leftovers wait for a choice and then help fill the gaps", () => {
  const ledger = start();
  const waiting = leftovers(ledger, feb);
  expect(waiting.map(({ budget, total }) => [budget.id, total])).toEqual([
    ["food", 378_00],
    ["bills", 170_00],
    ["transport", 95_00],
    ["fun", 80_00],
  ]);
  const settled = settleLeftovers(
    ledger,
    feb,
    { food: "return", bills: "return", transport: "roll", fun: "return" },
    date,
  );
  assertSound(settled);
  expect(leftovers(settled, feb)).toEqual([]);
  // $168 from Food and $80 from Fun came free in Second Bank.
  expect(setAside(settled, "fun")).toBe(200_00);
  // A rolled leftover comes on top, so the usual amount is still short.
  expect(setAside(settled, "transport")).toBe(115_00 + 95_00);
  expect(shortfalls(settled, feb).map(({ id }) => id)).toEqual(["transport"]);
});

test("a gap can use another wallet, be skipped, or wait", () => {
  const ledger = start();
  const [transport, fun] = shortfalls(ledger, feb);
  const resolved = resolveShortfalls(
    ledger,
    feb,
    { [fun?.key ?? ""]: { walletId: "main" }, [transport?.key ?? ""]: "skip" },
    date,
  );
  assertSound(resolved);
  expect(setAside(resolved, "fun")).toBe(200_00);
  expect(shortfalls(resolved, feb)).toEqual([]);
  expect(shortfalls(resolveShortfalls(ledger, feb, {}, date), feb)).toHaveLength(2);
});

test("two gaps never use the same free money", () => {
  const ledger = start();
  const fills = planFill(ledger, shortfalls(ledger, feb), () => "cash");
  // Cash has $140 left minus $75 for Transport.
  expect(fills.map(({ amount }) => amount)).toEqual([35_00, 30_00]);
});

test("amounts the user decided this month aren't short", () => {
  const input = { name: "Fun", amount: 300_00, repeats: true, leftover: "return" as const };
  const edited = editBudget(start(), "fun", input, feb);
  expect(shortfalls(edited, feb).map(({ id }) => id)).toEqual(["transport"]);
  const funded = fundBudget(start(), "fun", feb, { second: 10_00 }, { repeat: false });
  expect(shortfalls(funded, feb).map(({ id }) => id)).toEqual(["transport"]);
});

test("goals stop at the target, and one-time budgets leave after their leftover", () => {
  const base = sampleLedger();
  const ledger = start({
    ...base,
    goals: base.goals.map((goal) =>
      goal.id === "laptop" ? { ...goal, target: 930_00, monthly: { main: 100_00 } } : goal,
    ),
    budgets: base.budgets.map((budget) =>
      budget.id === "food" ? { ...budget, repeats: false } : budget,
    ),
  });
  const laptop = ledger.goals.find((goal) => goal.id === "laptop");
  expect(laptop && goalStatus(ledger, laptop).held).toBe(930_00);
  expect(shortfalls(ledger, feb).some(({ kind }) => kind === "goal")).toBe(false);

  expect(budgetsIn(ledger, feb).some(({ id }) => id === "food")).toBe(false);
  const rolled = settleLeftovers(ledger, feb, { food: "roll" }, date);
  // It can't roll over, so the money is free again and the budget is done.
  expect(budgetsIn(rolled, feb).some(({ id }) => id === "food")).toBe(false);
  expect(leftovers(rolled, feb).some(({ budget }) => budget.id === "food")).toBe(false);
  expect(walletBalance(rolled, "main").budgeted).toBe(
    walletBalance(ledger, "main").budgeted - 210_00,
  );
});

test("a budget that stopped filling starts the next month empty, and isn't short", () => {
  const food = { name: "Food", amount: 600_00, repeats: true, leftover: "return" as const };
  const stopped = editBudget(sampleLedger(), "food", { ...food, stopFill: true }, "2027-01");
  expect(setAside(start(stopped), "food")).toBe(0);
  expect(shortfalls(start(stopped), feb).some(({ id }) => id === "food")).toBe(false);
});

test("a lower monthly amount counts from the next month", () => {
  const food = { name: "Food", amount: 300_00, repeats: true, leftover: "return" as const };
  const edited = editBudget(sampleLedger(), "food", food, "2027-01");
  expect(budgetStatus(edited, "food", "2027-01").setAside).toBe(600_00);
  const status = budgetStatus(start(edited), "food", feb);
  expect([...status.wallets].map(([id, share]) => [id, share.setAside])).toEqual([
    ["main", 180_00],
    ["second", 120_00],
  ]);
});
