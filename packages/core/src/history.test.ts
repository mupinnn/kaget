import { expect, test } from "vitest";
import { deleteBudget } from "./budgets";
import { monthReport, pastMonths } from "./history";
import { settleLeftovers, startMonth } from "./month-start";
import { sampleLedger } from "./sample";

test("reports past months as they were, also after settling and deleting", () => {
  const started = startMonth(sampleLedger(), "2027-02", "2027-02-01");
  const settled = settleLeftovers(
    started,
    "2027-02",
    { food: "roll", fun: "return" },
    "2027-02-01",
  );
  const ledger = deleteBudget(settled, "fun", "2027-02-01");

  expect(pastMonths(ledger, "2027-02")).toEqual(["2027-01"]);
  expect(pastMonths(ledger, "2027-01")).toEqual([]);
  expect(
    monthReport(ledger, "2027-01").map(({ budget, had, spent }) => [budget.id, had, spent]),
  ).toEqual([
    ["food", 600_00, 222_00],
    ["bills", 950_00, 780_00],
    ["transport", 150_00, 55_00],
    ["fun", 200_00, 120_00],
  ]);
  // The rolled-over money counts for the new month.
  expect(monthReport(ledger, "2027-02")[0]?.had).toBe(978_00);
});
