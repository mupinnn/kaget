import type { Ledger } from "@kaget/core/ledger";
import { Refusal } from "@kaget/core/rules";
import { sampleLedger } from "@kaget/core/sample";
import { beforeEach, expect, test } from "vitest";
import { change } from "./change";
import { db, readLedger } from "./db";

beforeEach(async () => {
  await db.delete();
  await db.open();
  await change(() => sampleLedger());
});

const byId = (ledger: Ledger) => ledger.wallets.map((wallet) => wallet.id).sort();

test("stores a ledger and reads it back", async () => {
  const stored = await readLedger();
  expect(stored.settings).toEqual(sampleLedger().settings);
  expect(byId(stored)).toEqual(byId(sampleLedger()));
  expect(stored.records).toHaveLength(6);
});

test("adds, changes and removes rows", async () => {
  await change((ledger) => ({
    ...ledger,
    records: ledger.records.filter((record) => record.id !== "r1"),
    wallets: [
      ...ledger.wallets.map((w) => (w.id === "cash" ? { ...w, name: "Pocket" } : w)),
      { id: "new", name: "New", type: "bank", opening: 0, order: 4 },
    ],
  }));
  const stored = await readLedger();
  expect(stored.records.map((record) => record.id)).not.toContain("r1");
  expect(stored.wallets.find((w) => w.id === "cash")?.name).toBe("Pocket");
  expect(stored.wallets).toHaveLength(5);
});

test("a refused change saves nothing", async () => {
  const before = await readLedger();
  const attempt = change((ledger) => ({
    ...ledger,
    wallets: ledger.wallets.map((wallet) => ({ ...wallet, name: "Changed", opening: 0 })),
  }));
  await expect(attempt).rejects.toBeInstanceOf(Refusal);
  expect(await readLedger()).toEqual(before);
});

test("changes made at the same time both count", async () => {
  const spend = (id: string) =>
    change((ledger) => ({
      ...ledger,
      records: [
        ...ledger.records,
        {
          id,
          type: "expense",
          date: "2027-01-12",
          createdAt: 0,
          walletId: "cash",
          amount: 100_00,
          note: "",
        },
      ],
    }));
  const results = await Promise.allSettled([spend("a"), spend("b")]);
  // Cash has $140 free, so only one of them fits.
  expect(results.map((result) => result.status).sort()).toEqual(["fulfilled", "rejected"]);
});

test("reads wallets, budgets and goals in the user's order, not by id", async () => {
  const { wallets, budgets, goals } = await readLedger();
  const names = [wallets, budgets, goals].map((rows) => rows.map((row) => row.id));
  expect(names).toEqual([
    ["main", "second", "cash", "ewallet"],
    ["food", "bills", "transport", "fun"],
    ["laptop", "emergency"],
  ]);
});
