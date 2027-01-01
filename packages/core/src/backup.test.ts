import { expect, test } from "vitest";
import { makeBackup, readBackup, restoreBackup } from "./backup";
import { emptyLedger } from "./ledger";
import { startMonth } from "./month-start";
import { sampleLedger } from "./sample";

const now = new Date("2027-01-12T10:00:00Z");
const read =
  (ledger: unknown, extra = {}) =>
  () =>
    readBackup(
      JSON.stringify({ app: "kaget", version: 1, madeAt: now.toISOString(), ledger, ...extra }),
    );

test("a backup brings everything back", () => {
  const ledger = startMonth(sampleLedger(), "2027-02", "2027-02-01");
  const backup = readBackup(makeBackup(ledger, now));
  expect(backup.madeAt).toBe("2027-01-12T10:00:00.000Z");
  expect(restoreBackup(emptyLedger, backup)).toEqual(ledger);
});

test("reminders belong to the device", () => {
  const ledger = sampleLedger();
  const on = ledger.settings && { ...ledger.settings, remindDaily: true };
  const backup = readBackup(makeBackup({ ...ledger, settings: on }, now));
  expect(restoreBackup(emptyLedger, backup).settings?.remindDaily).toBe(false);
  expect(restoreBackup({ ...ledger, settings: on }, backup).settings?.remindDaily).toBe(true);
});

test("refuses other files and newer versions", () => {
  expect(() => readBackup("not json")).toThrow("not a KaGet backup");
  expect(() => readBackup('{"app":"other"}')).toThrow("not a KaGet backup");
  expect(read(sampleLedger(), { version: 2 })).toThrow("newer version");
});

test("refuses damaged data", () => {
  const ledger = sampleLedger();
  const [wallet, ...wallets] = ledger.wallets;
  const damaged: [string, unknown][] = [
    ["missing table", { ...ledger, goals: undefined }],
    ["no settings", { ...ledger, settings: undefined }],
    ["text amount", { ...ledger, wallets: [{ ...wallet, opening: "5" }, ...wallets] }],
    ["part of a cent", { ...ledger, wallets: [{ ...wallet, opening: 0.5 }, ...wallets] }],
    ["unknown wallet", { ...ledger, wallets }],
    ["same id twice", { ...ledger, wallets: [wallet, ...ledger.wallets] }],
    ["unknown type", { ...ledger, records: [{ ...ledger.records[0], type: "toString" }] }],
    ["impossible date", { ...ledger, records: [{ ...ledger.records[0], date: "2027-02-30" }] }],
    [
      "less money than is reserved",
      { ...ledger, wallets: ledger.wallets.map((row) => ({ ...row, opening: 0 })) },
    ],
  ];
  for (const [name, data] of damaged) expect(read(data), name).toThrow("damaged");
  expect(read(ledger)).not.toThrow();
});
