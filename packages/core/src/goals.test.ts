import { expect, test } from "vitest";
import { addGoal, addToGoal, archiveGoal, editGoal, withdraw } from "./goals";
import { activeGoals, type Goal, goalStatus, type Ledger, walletBalance } from "./ledger";
import { assertSound, Refusal } from "./rules";
import { sampleLedger } from "./sample";

const date = "2027-01-12";
const goalOf = (ledger: Ledger, id: string) => ledger.goals.find((goal) => goal.id === id) as Goal;

test("locks free money, and again every month when it repeats", () => {
  const added = addGoal(sampleLedger(), "bike", { name: " Bike ", target: 200_00 });
  const ledger = addToGoal(added, "bike", { main: 100_00, cash: 0 }, { repeat: true, date });
  expect(goalOf(ledger, "bike")).toMatchObject({ name: "Bike", monthly: { main: 100_00 } });
  expect(goalStatus(ledger, goalOf(ledger, "bike"))).toMatchObject({
    held: 100_00,
    remaining: 100_00,
    reached: false,
  });
  expect(walletBalance(ledger, "main")).toMatchObject({ free: 1520_00, locked: 500_00 });

  const stopped = editGoal(ledger, "bike", { name: "Bike", target: 100_00, stopMonthly: true });
  expect(goalOf(stopped, "bike").monthly).toBeUndefined();
  expect(goalStatus(stopped, goalOf(stopped, "bike")).reached).toBe(true);
});

test("can't lock more than is free", () => {
  const ledger = addToGoal(sampleLedger(), "laptop", { cash: 141_00 }, { repeat: false, date });
  expect(() => assertSound(ledger)).toThrow(Refusal);
});

test("ending a goal frees its money where it is", () => {
  const ledger = archiveGoal(sampleLedger(), "laptop", date);
  expect(activeGoals(ledger).map(({ id }) => id)).toEqual(["emergency"]);
  expect(walletBalance(ledger, "main").free).toBe(2020_00);
  expect(walletBalance(ledger, "second").free).toBe(802_00);
});

test("withdraws from the receiving wallet first and transfers the rest", () => {
  const ledger = withdraw(sampleLedger(), "laptop", { amount: 450_00, to: "main", date });
  assertSound(ledger);
  expect(goalStatus(ledger, goalOf(ledger, "laptop")).held).toBe(450_00);
  expect(walletBalance(ledger, "main")).toMatchObject({ balance: 2450_00, free: 2070_00 });
  expect(walletBalance(ledger, "second")).toMatchObject({ balance: 1600_00, free: 302_00 });
  expect(ledger.records.at(-1)).toMatchObject({
    type: "transfer",
    walletId: "second",
    toWalletId: "main",
    amount: 50_00,
    goalId: "laptop",
  });
});

test("withdraws into a wallet without goal money", () => {
  const ledger = withdraw(sampleLedger(), "laptop", { amount: 900_00, to: "cash", date });
  assertSound(ledger);
  expect(walletBalance(ledger, "cash").free).toBe(1040_00);
  expect(() => withdraw(ledger, "laptop", { amount: 1, to: "cash", date })).toThrow(Refusal);
});
