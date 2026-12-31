import { expect, test } from "@playwright/test";
import { addBudget, addRecord, setDate, setUp } from "./app";

test("fills repeating budgets when a month starts", async ({ page }) => {
  await setDate(page, "2027-01-12");
  await setUp(page, { wallets: [["Main Bank", "500"]] });
  await addBudget(page, "Food", "100", "Main Bank");
  await addRecord(page, "expense", "100");

  await setDate(page, "2027-02-01");
  await page.goto("/budgets");
  await expect(page.getByRole("main").getByText("left of $100")).toBeVisible();
  await page.getByRole("link", { name: "Wallets" }).click();
  await expect(page.getByRole("main").getByText("$300 free · $100 budgeted").first()).toBeVisible();
});
