import { expect, type Page, test } from "@playwright/test";
import { addBudget, setDate, setUp } from "./app";

const record = (page: Page) => page.getByRole("dialog", { name: "Record" });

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
  await page.goto("/app/goals?form=goal");
  await page.getByLabel("Goal name").fill("Trip");
  await page.getByLabel("Target amount").fill("900");
  await page.getByRole("button", { name: "Add first money" }).click();
  await page.getByRole("spinbutton", { name: "Main Bank" }).fill("200");
  await page.getByRole("button", { name: "Lock $200" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();

  // $100 budgeted and $100 free, so $150 is $50 over.
  await page.goto("/app/budgets?form=record");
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
  await page.goto("/app/wallets?form=record&type=transfer");
  for (const key of ["1", "0", "0"]) {
    await page.getByRole("button", { name: key, exact: true }).click();
  }
  await page.getByLabel("Transfer fee").fill("1");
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
    await page.goto(`/app/records?form=record&type=${type}`);
    await record(page)
      .getByLabel("Amount")
      .fill(amount as string);
    await record(page)
      .getByLabel("Note")
      .fill(note as string);
    await record(page).getByLabel("Note").press("Enter");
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

test("edits and deletes records, unless the money is needed", async ({ page }) => {
  await setUp(page, { wallets: [["Cash", "0"]] });
  await page.goto("/app/records?form=record&type=income");
  await record(page).getByLabel("Amount").fill("100");
  await record(page).getByLabel("Amount").press("Enter");
  await expect(record(page)).toBeHidden();
  await addBudget(page, "Food", "80", "Cash");

  await page.goto("/app/records");
  await page.getByRole("button", { name: "Salary" }).click();
  await page.getByRole("button", { name: "Edit record" }).click();
  const edit = page.getByRole("dialog", { name: "Edit record" });
  await edit.getByLabel("Amount").fill("50");
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(edit.getByRole("alert")).toContainText("need $30 of this money in Cash");
  await edit.getByLabel("Amount").fill("90");
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(edit).toBeHidden();

  const panel = page.getByRole("complementary", { name: "Income" });
  await expect(panel).toContainText("+$90.00");
  await panel.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("$90 is taken out of free money in Cash.")).toBeVisible();
  await page.getByRole("button", { name: "Delete record" }).click();
  const refused = page.getByRole("dialog", { name: "This money is already set aside" });
  await expect(refused).toContainText("Without this $90 income, Cash would be $80 short");
  await refused.getByRole("button", { name: "Keep the record" }).click();
  await expect(refused).toBeHidden();
  await expect(panel).toContainText("+$90.00");

  // Without the budget nothing holds it back.
  await page.goto("/app/budgets");
  await page.getByRole("button", { name: "Food" }).click();
  await page.getByRole("button", { name: "Edit budget" }).click();
  await page.getByRole("button", { name: "Delete budget" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete budget" }).click();
  await expect(page.getByRole("heading", { name: "No budgets yet" })).toBeVisible();
  await page.goto("/app/records");
  await page.getByRole("button", { name: "Salary" }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete record" }).click();
  await expect(page.getByRole("heading", { name: "Nothing recorded yet" })).toBeVisible();
});

test("splits one payment over budgets", async ({ page }) => {
  await setUp(page);
  await addBudget(page, "Food", "50", "Main Bank");
  await addBudget(page, "Fun", "50", "Main Bank");
  await page.goto("/app/records?form=record");
  await record(page).getByRole("button", { name: "Split items" }).click();

  const form = page.getByRole("dialog", { name: "Split" });
  await form.getByLabel("Where you paid").fill("City Mart");
  const item = (index: number) => form.getByRole("group", { name: `Item ${index}` });
  await item(1).getByLabel("Item", { exact: true }).fill("Groceries");
  await item(1).getByLabel("Amount").fill("42");
  await item(2).getByLabel("Item", { exact: true }).fill("Movie snacks");
  await item(2).getByLabel("Amount").fill("6");
  await item(2).getByRole("combobox", { name: "Budget" }).click();
  await item(2).getByRole("option", { name: "Fun" }).click();
  await expect(form.getByText("Food $42 · Fun $6")).toBeVisible();
  await form.getByRole("button", { name: "Save expense" }).click();
  await expect(form).toBeHidden();

  await expect(page.getByText("Food, Fun, 2 items")).toBeVisible();
  await page.getByRole("button", { name: "City Mart" }).click();
  await expect(page.getByRole("complementary", { name: "Expense" })).toContainText("Movie snacks");
  await page.getByRole("button", { name: "Edit record" }).click();
  await expect(
    page.getByRole("dialog", { name: "Edit split" }).getByLabel("Item", { exact: true }).first(),
  ).toHaveValue("Groceries");
});

test("records on an earlier date on a phone, and stops at goal money", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setDate(page, "2027-01-12");
  await setUp(page, { wallets: [["Main Bank", "100"]] });
  await page.goto("/app/records?form=record");
  const press = async (...keys: string[]) => {
    for (const key of keys) await page.getByRole("button", { name: key, exact: true }).click();
  };

  await press("9", "0", "0");
  await page.getByRole("button", { name: "Save expense" }).click();
  const sheet = page.getByRole("dialog", { name: "More than Main Bank holds" });
  await expect(sheet).toBeVisible();
  await sheet.getByRole("button", { name: "Change the expense" }).click();
  await expect(sheet).toBeHidden();

  // What was typed is still there.
  await press("Delete");
  await page.getByRole("textbox", { name: "Date" }).click();
  await page.getByRole("button", { name: /January 8, 2027/ }).click();
  await expect(page.getByRole("textbox", { name: "Date" })).toHaveValue("01/08/2027");
  await page.getByRole("button", { name: "Save expense" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Jan 8" })).toBeVisible();
  await expect(page.getByText("−$90.00")).toBeVisible();
});

test("steps back from budgeted money to the expense on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setUp(page, { wallets: [["Main Bank", "100"]] });
  await addBudget(page, "Food", "80", "Main Bank");
  await page.goto("/app/records?form=record");
  await record(page).getByText("None", { exact: true }).click();
  for (const key of ["5", "0"]) {
    await record(page).getByRole("button", { name: key, exact: true }).click();
  }
  await record(page).getByRole("button", { name: "Save expense" }).click();

  const question = page.getByRole("dialog", { name: "Use budgeted money?" });
  await question.getByRole("button", { name: "Close" }).click();
  await expect(question).toBeHidden();
  await expect(record(page).getByText("$50", { exact: true })).toBeVisible();

  await record(page).getByRole("button", { name: "Save expense" }).click();
  await question.getByText("Food", { exact: true }).click();
  await expect(question.getByText("$80 now, $50 after")).toBeVisible();
  await question.getByRole("button", { name: "Save expense" }).click();
  await expect(question).toBeHidden();
  await expect(page.getByText("−$50.00")).toBeVisible();
});
