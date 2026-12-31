import { expect, type Page, test } from "@playwright/test";
import { setUp } from "./app";

const record = (page: Page) => page.getByRole("dialog", { name: "Record" });

async function addBudget(page: Page, name: string, amount: string, wallet: string) {
  await page.goto("/budgets?form=budget");
  await page.getByLabel("Budget name").fill(name);
  await page.getByLabel("Amount each month").fill(amount);
  await page.getByRole("button", { name: "Choose wallets" }).click();
  await page.getByRole("spinbutton", { name: wallet }).fill(amount);
  await page.getByRole("button", { name: `Set aside $${amount}` }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
}

test("records income with a new source", async ({ page }) => {
  await setUp(page);
  await page.getByRole("link", { name: "Record", exact: true }).click();
  await record(page).getByText("Income", { exact: true }).click();
  await record(page).getByLabel("Amount").fill("250.5");
  await record(page).getByRole("button", { name: "+ Add income source" }).click();
  await record(page).getByLabel("New income source").fill("Tutoring");
  await record(page).getByLabel("New income source").press("Enter");
  await expect(record(page).getByRole("radio", { name: "Tutoring" })).toBeChecked();
  await record(page).getByLabel("Amount").press("Enter");
  await expect(record(page)).toBeHidden();

  await page.getByRole("link", { name: "Wallets" }).click();
  await page.getByRole("button", { name: "Main Bank" }).click();
  await expect(page.getByText("Tutoring")).toBeVisible();
  await expect(page.getByText("+$250.50")).toBeVisible();
});

test("an expense goes over budget, borrows from a budget, then needs a goal", async ({ page }) => {
  await setUp(page, { wallets: [["Main Bank", "500"]] });
  await addBudget(page, "Food", "100", "Main Bank");
  await addBudget(page, "Fun", "100", "Main Bank");
  await page.goto("/goals?form=goal");
  await page.getByLabel("Goal name").fill("Trip");
  await page.getByLabel("Target amount").fill("900");
  await page.getByRole("button", { name: "Add first money" }).click();
  await page.getByRole("spinbutton", { name: "Main Bank" }).fill("200");
  await page.getByRole("button", { name: "Lock $200" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();

  // $100 budgeted and $100 free, so $150 is $50 over.
  await page.goto("/budgets?form=record");
  await record(page).getByLabel("Amount").fill("150");
  await expect(record(page).getByText("$50 over budget, taken from free money")).toBeVisible();

  // $250 also needs $50 from Fun.
  await record(page).getByLabel("Amount").fill("250");
  await expect(record(page).getByText("Needs $50 from another budget")).toBeVisible();
  await record(page).getByRole("button", { name: "Save expense" }).click();
  await expect(record(page).getByText("Use budgeted money?")).toBeVisible();
  await record(page).getByRole("checkbox", { name: "Fun" }).check({ force: true });
  await expect(record(page).getByText("$100 now, $50 after")).toBeVisible();

  // $350 is $50 more than everything outside the goal.
  await record(page).getByRole("button", { name: "Change the expense" }).click();
  await record(page).getByLabel("Amount").fill("350");
  await record(page).getByRole("button", { name: "Save expense" }).click();
  await expect(record(page).getByText("Not enough free money")).toBeVisible();
  await record(page).getByRole("button", { name: "Withdraw $50 from Trip" }).click();
  await record(page).getByRole("button", { name: "Withdraw $50", exact: true }).click();

  // The expense is still there, and now the budgets can cover it.
  await expect(record(page).getByRole("button", { name: "Save expense" })).toBeVisible();
  await expect(record(page).getByLabel("Amount")).toHaveValue("$350");
  await record(page).getByRole("button", { name: "Save expense" }).click();
  await record(page).getByRole("checkbox", { name: "Fun" }).check({ force: true });
  await record(page).getByRole("button", { name: "Save expense" }).click();
  await expect(record(page)).toBeHidden();
  await expect(page.getByRole("main").getByText("$250 over")).toBeVisible();
});

test("records a transfer of free money on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setUp(page, {
    wallets: [
      ["Main Bank", "100"],
      ["Cash", "0"],
    ],
  });
  await page.goto("/wallets?form=record&type=transfer");
  for (const key of ["1", "0", "0"]) {
    await page.getByRole("button", { name: key, exact: true }).click();
  }
  await page.getByLabel("Transfer fee, optional").fill("1");
  await expect(page.getByText("Only $100 is free. The rest is reserved or locked")).toBeVisible();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("$11 leaves Main Bank · $10 arrives")).toBeVisible();
  await page.getByRole("button", { name: "Save transfer" }).click();
  await expect(page.getByText("Total in 2 wallets")).toBeVisible();
  await expect(page.getByText("$99", { exact: true })).toBeVisible();
});

test("searches and filters records", async ({ page }) => {
  await setUp(page);
  for (const [type, amount, note] of [
    ["expense", "32", "Green Market"],
    ["income", "100", "Refund"],
  ]) {
    await page.goto(`/records?form=record&type=${type}`);
    await record(page)
      .getByLabel("Amount")
      .fill(amount as string);
    await record(page)
      .getByLabel("Note, optional")
      .fill(note as string);
    await record(page).getByLabel("Note, optional").press("Enter");
    await expect(record(page)).toBeHidden();
  }

  const rows = page.getByRole("table", { name: "Records" }).getByRole("row");
  await expect(rows).toHaveCount(3);
  await page.getByText("Income", { exact: true }).first().click();
  await expect(rows).toHaveCount(2);
  await page.getByText("All", { exact: true }).click();
  await page.getByLabel("Search records").fill("green");
  await page.getByRole("button", { name: "Green Market" }).click();
  await expect(page.getByRole("complementary", { name: "Expense" })).toContainText("−$32.00");
  await page.getByLabel("Search records").fill("nothing");
  await expect(page.getByText("No records match.")).toBeVisible();
});
