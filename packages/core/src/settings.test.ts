import { expect, test } from "vitest";
import { balancesOf } from "./ledger";
import { monthOf } from "./month";
import { assertSound, Refusal } from "./rules";
import { sampleLedger } from "./sample";
import { changeCurrency, changeMonthStart, monthStartOf, updateSettings } from "./settings";
import { startLedger } from "./setup";

test("updates simple settings", () => {
  const ledger = updateSettings(sampleLedger(), { name: "Kim", hideAmounts: true });
  expect(ledger.settings).toMatchObject({ name: "Kim", hideAmounts: true, currency: "USD" });
});

test("keeps typed numbers when the currency changes, until there are records", () => {
  expect(() => changeCurrency(sampleLedger(), "IDR")).toThrow(Refusal);

  const wallets = [{ name: "Bank", opening: 2400_50 }];
  const usd = startLedger({ name: "", currency: "USD", wallets }, "2027-01-12");
  const walletId = usd.wallets[0]?.id ?? "";
  const row = { month: "2027-01", walletId, kind: "fund" as const };
  const funded = {
    ...usd,
    fundings: [
      { ...row, id: "1", budgetId: "a", amount: 1200_75 },
      { ...row, id: "2", budgetId: "b", amount: 1199_75 },
    ],
  };
  const idr = changeCurrency(funded, "IDR");
  expect(idr.wallets[0]?.opening).toBe(2401);
  expect(idr.fundings.map((funding) => funding.amount)).toEqual([1200, 1199]);
  assertSound(idr);
  expect(changeCurrency(idr, "EUR").wallets[0]?.opening).toBe(2401_00);
  expect(balancesOf(changeCurrency(funded, "EUR"))).toEqual(balancesOf(funded));
});

test("a new month start never moves today into another month", () => {
  const change = (day: 1 | 25, today: string, ledger = sampleLedger()) => {
    const next = changeMonthStart(ledger, day, today);
    const starts = next.settings?.monthStarts ?? [];
    expect(monthOf(today, starts)).toBe(monthOf(today, ledger.settings?.monthStarts ?? []));
    return next;
  };
  const from = (ledger = sampleLedger(), today: string) =>
    ledger.settings && monthStartOf(ledger.settings, today);

  const early = change(25, "2027-01-12");
  expect(from(early, "2027-01-12")).toEqual({ day: 25, from: "2027-01-25" });
  expect(from(early, "2027-01-26")).toEqual({ day: 25, from: undefined });
  // On the 28th, February would already have begun.
  expect(from(change(25, "2027-01-28"), "2027-01-28")).toEqual({ day: 25, from: "2027-02-25" });
  // Changing back before it applies.
  expect(from(change(1, "2027-01-12", early), "2027-01-12")).toEqual({ day: 1, from: undefined });
  expect(from(change(1, "2027-01-26", early), "2027-01-26")).toEqual({
    day: 1,
    from: "2027-03-01",
  });
});
