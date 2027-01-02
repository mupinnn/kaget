import { expect, test } from "vitest";
import { withdraw } from "./goals";
import {
  budgetStatus,
  type Expense,
  type Income,
  type Ledger,
  type Transfer,
  walletBalance,
} from "./ledger";
import {
  addIncomeSource,
  deleteIncomeSource,
  removeRecord,
  renameIncomeSource,
  saveRecord,
} from "./records";
import { assertSound, Refusal } from "./rules";
import { sampleLedger } from "./sample";

const base = { date: "2027-01-12", createdAt: 1, note: "" };
const month = "2027-01";
const expense = (walletId: string, amount: number, budgetId?: string): Expense => ({
  ...base,
  id: "new",
  type: "expense",
  walletId,
  amount,
  budgetId,
});

test("income adds to free money and can't be deleted once it's needed", () => {
  const income: Income = {
    ...base,
    id: "pay",
    type: "income",
    walletId: "cash",
    amount: 100_00,
    source: "Gift",
  };
  const ledger = saveRecord(sampleLedger(), income);
  expect(walletBalance(ledger, "cash").free).toBe(240_00);

  const spent = saveRecord(ledger, expense("cash", 200_00));
  assertSound(spent);
  expect(() => assertSound(removeRecord(spent, "pay"))).toThrow(Refusal);
});

test("an expense beyond its budget uses free money, then the budgets picked", () => {
  const over = saveRecord(sampleLedger(), expense("second", 200_00, "food"));
  assertSound(over);
  expect(walletBalance(over, "second")).toMatchObject({ budgeted: 80_00, free: 270_00 });

  // $168 of Food, $302 free and $30 from Fun.
  const covered = saveRecord(sampleLedger(), expense("second", 500_00, "food"), ["fun"]);
  assertSound(covered);
  expect(walletBalance(covered, "second")).toMatchObject({ budgeted: 50_00, free: 0 });
  expect(() => saveRecord(sampleLedger(), expense("second", 500_00, "food"))).toThrow(Refusal);

  // Deleting it gives Fun its money back.
  const undone = removeRecord(covered, "new");
  expect(budgetStatus(undone, "fun", month)).toEqual(budgetStatus(sampleLedger(), "fun", month));
  expect(walletBalance(undone, "second")).toEqual(walletBalance(sampleLedger(), "second"));
});

test("goal money blocks an expense", () => {
  expect(() => saveRecord(sampleLedger(), expense("second", 600_00), ["food", "fun"])).toThrow(
    Refusal,
  );
});

test("editing checks the rules as if the old version never existed", () => {
  const first = saveRecord(sampleLedger(), expense("second", 400_00), ["food"]);
  expect(budgetStatus(first, "food", month).setAside).toBe(502_00);
  const edited = saveRecord(first, expense("second", 300_00));
  assertSound(edited);
  expect(budgetStatus(edited, "food", month).setAside).toBe(600_00);
});

test("a transfer moves free money only, with the fee on top", () => {
  const transfer: Transfer = {
    ...base,
    id: "t",
    type: "transfer",
    walletId: "cash",
    toWalletId: "main",
    amount: 139_00,
    fee: 1_00,
  };
  const ledger = saveRecord(sampleLedger(), transfer);
  assertSound(ledger);
  expect(walletBalance(ledger, "cash").free).toBe(0);
  expect(walletBalance(ledger, "main").free).toBe(1759_00);
  expect(() => assertSound(saveRecord(ledger, { ...transfer, fee: 2_00 }))).toThrow(Refusal);
});

test("deleting a withdrawal's transfer locks the money again", () => {
  const before = sampleLedger();
  const taken = withdraw(before, "laptop", { amount: 500_00, to: "cash", date: "2027-01-12" });
  const ids = taken.records.filter((record) => !before.records.includes(record));
  const undone = ids.reduce((ledger, { id }) => removeRecord(ledger, id), taken);
  expect(walletBalance(undone, "main")).toEqual(walletBalance(before, "main"));
  expect(walletBalance(undone, "second")).toEqual(walletBalance(before, "second"));
});

test("records of a deleted wallet can't change", () => {
  const ledger = sampleLedger();
  const wallets = ledger.wallets.map((wallet) =>
    wallet.id === "cash" ? { ...wallet, deletedAt: "2027-01-12" } : wallet,
  );
  expect(() => removeRecord({ ...ledger, wallets }, "r4")).toThrow(Refusal);
});

test("adds an income source once", () => {
  const ledger = addIncomeSource(sampleLedger(), " Rent ");
  expect(ledger.settings?.incomeSources.at(-1)).toBe("Rent");
  expect(addIncomeSource(ledger, "rent")).toBe(ledger);
});

const gift: Income = {
  ...base,
  id: "gift",
  type: "income",
  walletId: "cash",
  amount: 5_00,
  source: "Gift",
};
const sourceOf = (ledger: Ledger) =>
  ledger.records.find((record): record is Income => record.type === "income")?.source;

test("renaming an income source renames it on past income", () => {
  const ledger = renameIncomeSource(saveRecord(sampleLedger(), gift), "Gift", " Presents ");
  expect(ledger.settings?.incomeSources).toEqual(["Salary", "Freelance", "Presents", "Other"]);
  expect(sourceOf(ledger)).toBe("Presents");

  // New capitals are fine. Another source's name, nothing, or too much isn't.
  expect(renameIncomeSource(ledger, "Salary", "SALARY").settings?.incomeSources[0]).toBe("SALARY");
  for (const name of ["salary", "  ", "x".repeat(31)]) {
    expect(() => renameIncomeSource(ledger, "Presents", name)).toThrow(Refusal);
  }
});

test("deleting an income source keeps it on past income, and one always stays", () => {
  const ledger = deleteIncomeSource(saveRecord(sampleLedger(), gift), "Gift");
  expect(ledger.settings?.incomeSources).toEqual(["Salary", "Freelance", "Other"]);
  expect(sourceOf(ledger)).toBe("Gift");
  const last = ["Salary", "Freelance"].reduce(deleteIncomeSource, ledger);
  expect(() => deleteIncomeSource(last, "Other")).toThrow(Refusal);
});
