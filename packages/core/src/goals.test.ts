import { expect, test } from "vitest";
import { addGoal, addToGoal, archiveGoal, buyGoal, editGoal, keepGoal, withdraw } from "./goals";
import { activeGoals, type Goal, goalStatus, type Ledger, walletBalance } from "./ledger";
import { removeRecord } from "./records";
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

test("buying moves the money to the paying wallet and ends the goal", () => {
  const before = sampleLedger();
  const input = { walletId: "main", amount: 850_00, date, note: "" };
  const ledger = buyGoal(before, "laptop", input);
  assertSound(ledger);
  expect(activeGoals(ledger).map(({ id }) => id)).toEqual(["emergency"]);
  // $400 was there, $450 came from Second Bank and the last $50 is free there.
  expect(walletBalance(ledger, "main")).toMatchObject({ balance: 2000_00, free: 1620_00 });
  expect(walletBalance(ledger, "second")).toMatchObject({ balance: 1200_00, free: 352_00 });

  // Deleting the purchase opens the goal again, with the money where it is now.
  const purchase = ledger.records.find((record) => record.type === "expense" && record.goalId);
  const undone = removeRecord(ledger, purchase?.id ?? "");
  assertSound(undone);
  const status = goalStatus(undone, goalOf(undone, "laptop"));
  expect(status.held).toBe(900_00);
  expect(Object.fromEntries(status.wallets)).toEqual({ main: 850_00, second: 50_00 });
});

test("a purchase above the goal uses free money, but not more", () => {
  const input = { walletId: "second", amount: 1200_00, date, note: "" };
  const ledger = buyGoal(sampleLedger(), "laptop", input);
  assertSound(ledger);
  expect(walletBalance(ledger, "second").free).toBe(2_00);
  expect(() => buyGoal(sampleLedger(), "laptop", { ...input, amount: 1203_00 })).toThrow(Refusal);
});

test("a target below what is saved counts as reached, and asks again what to do", () => {
  const kept = keepGoal(sampleLedger(), "laptop");
  const ledger = editGoal(kept, "laptop", { name: "New laptop", target: 500_00 });
  expect(goalStatus(ledger, goalOf(ledger, "laptop"))).toMatchObject({
    held: 900_00,
    reached: true,
  });
  expect(goalOf(ledger, "laptop").keep).toBeUndefined();
});
