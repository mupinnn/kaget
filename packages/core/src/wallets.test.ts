import { expect, test } from "vitest";
import { activeWallets, balancesOf, walletBalance } from "./ledger";
import { assertSound, Refusal } from "./rules";
import { sampleLedger } from "./sample";
import { addWallet, deleteWallet, editWallet } from "./wallets";

test("adds a wallet at the end", () => {
  const ledger = addWallet(sampleLedger(), { name: " Savings ", type: "bank", opening: 50_00 });
  const wallet = activeWallets(ledger).at(-1);
  expect(wallet?.name).toBe("Savings");
  expect(balancesOf(ledger).total.free).toBe(2152_00);
});

test("saves a corrected balance as an adjustment", () => {
  const input = { name: "Pocket", type: "cash" as const, balance: 170_00 };
  const ledger = editWallet(sampleLedger(), "cash", input, "2027-01-12");
  expect(walletBalance(ledger, "cash").balance).toBe(170_00);
  expect(ledger.records.at(-1)).toMatchObject({ type: "adjustment", amount: -10_00 });

  // Only renaming adds no record.
  expect(editWallet(ledger, "cash", input, "2027-01-12").records).toBe(ledger.records);
});

test("a balance can't go under what budgets and goals hold", () => {
  const input = { name: "Cash", type: "cash" as const, balance: 39_00 };
  const ledger = editWallet(sampleLedger(), "cash", input, "2027-01-12");
  expect(() => assertSound(ledger)).toThrow(Refusal);
});

test("deletes a wallet only when nothing is reserved in it", () => {
  const ledger = sampleLedger();
  expect(() => deleteWallet(ledger, "cash", "2027-01-12")).toThrow(Refusal);

  const empty = { ...ledger, fundings: ledger.fundings.filter((row) => row.walletId !== "cash") };
  const next = deleteWallet(empty, "cash", "2027-01-12");
  expect(activeWallets(next).map((wallet) => wallet.id)).toEqual(["main", "second", "ewallet"]);
  expect(next.budgets.find((budget) => budget.id === "transport")?.split).toEqual({
    ewallet: 75_00,
  });
});
