import { expect, test } from "vitest";
import { recordsToCsv } from "./csv";
import type { Ledger } from "./ledger";
import { sampleLedger } from "./sample";

test("writes every record, with splits per item and safe text", () => {
  const base = { createdAt: 0, walletId: "main", note: "" };
  const ledger: Ledger = {
    ...sampleLedger(),
    records: [
      {
        ...base,
        id: "2",
        type: "transfer",
        date: "2027-01-09",
        amount: 60_00,
        toWalletId: "cash",
        fee: 1_00,
      },
      {
        ...base,
        id: "1",
        type: "expense",
        date: "2027-01-08",
        amount: 48_20,
        place: 'Fresh "Basket", North',
        items: [
          { id: "a", name: "=1+1", amount: 40_00, budgetId: "food" },
          { id: "b", name: "Soap", amount: 8_20 },
        ],
      },
      { ...base, id: "3", type: "income", date: "2027-01-10", amount: 3200_00, source: "Salary" },
      { ...base, id: "4", type: "adjustment", date: "2027-01-11", amount: -5_50 },
    ],
  };
  expect(recordsToCsv(ledger).split("\r\n")).toEqual([
    "Date,Type,Amount,Currency,Wallet,To wallet,Fee,Budget,Source,Place,Item,Note",
    '2027-01-08,expense,-40,USD,Main Bank,,,Food,,"Fresh ""Basket"", North",\'=1+1,',
    '2027-01-08,expense,-8.2,USD,Main Bank,,,,,"Fresh ""Basket"", North",Soap,',
    "2027-01-09,transfer,60,USD,Main Bank,Cash,-1,,,,,",
    "2027-01-10,income,3200,USD,Main Bank,,,,Salary,,,",
    "2027-01-11,adjustment,-5.5,USD,Main Bank,,,,,,,",
    "",
  ]);
});
