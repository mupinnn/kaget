import { expect, test } from "vitest";
import { balancesOf } from "./ledger";
import { startLedger } from "./setup";

test("starts with the wallets as free money and nothing recorded", () => {
  const ledger = startLedger(
    {
      name: " Alex ",
      currency: "USD",
      wallets: [
        { name: "Main Bank", opening: 2400_00 },
        { name: "Cash", opening: 180_00 },
      ],
    },
    "2027-01-12",
  );
  expect(balancesOf(ledger).total.free).toBe(2580_00);
  expect(ledger.settings).toMatchObject({ name: "Alex", currency: "USD" });
  // Opening balances aren't records, which would lock the currency.
  expect(ledger.records).toEqual([]);
});
