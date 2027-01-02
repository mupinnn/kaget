import { expect, test } from "@playwright/test";
import { addBudget, addRecord, setDate, setUp } from "./app";

test("fills repeating budgets when a month starts", async ({ page }) => {
  await setDate(page, "2027-01-12");
  await setUp(page, { wallets: [["Main Bank", "500"]] });
  await addBudget(page, "Food", "100", "Main Bank");
  await addRecord(page, "expense", "100");

  await setDate(page, "2027-02-01");
  await page.goto("/app/budgets");
  await expect(page.getByRole("main").getByText("left of $100")).toBeVisible();
  await page.getByRole("link", { name: "Wallets" }).click();
  await expect(page.getByRole("main").getByText("$300 free · $100 budgeted").first()).toBeVisible();
});

test("returns or rolls over what is left, then settles what is short", async ({ page }) => {
  await setDate(page, "2027-01-12");
  await setUp(page, {
    wallets: [
      ["Main Bank", "250"],
      ["Cash", "30"],
    ],
  });
  await addBudget(page, "Food", "100", "Main Bank");
  await addBudget(page, "Fun", "100", "Main Bank");

  // $50 is free, so February starts short.
  await setDate(page, "2027-02-01");
  await page.goto("/app/budgets");
  await expect(page.getByText("2 budgets are waiting for your choice.")).toBeVisible();
  const marker = page.getByRole("navigation").getByRole("img", { name: "Action needed" });
  await expect(marker).toBeVisible();
  await page.getByRole("link", { name: "Review leftovers" }).click();
  await expect(page.getByRole("heading", { name: "January leftovers" })).toBeVisible();
  await page
    .getByRole("radiogroup", { name: "What to do with Fun" })
    .getByText("Roll over")
    .click();
  await expect(page.getByText("February Fun becomes $150")).toBeVisible();
  await page.getByRole("button", { name: "Confirm" }).click();

  // Food's $100 filled Food and half of Fun.
  await expect(page.getByRole("heading", { name: "February is short" })).toBeVisible();
  await expect(page.getByText("Main Bank: $50 of $100 set aside")).toBeVisible();
  await page.getByText("Use Cash", { exact: true }).click();
  await expect(page.getByText(/^Takes \$30 from Cash.*\$20 stays short\.$/)).toBeVisible();
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByRole("heading", { name: "Budgets" })).toBeVisible();
  await expect(page.getByText("February is $20 short")).toBeVisible();

  // Money arrives where it was missing.
  await page.goto("/app/budgets?form=record&type=income");
  const form = page.getByRole("dialog", { name: "Record" });
  await form.getByLabel("Amount").fill("500");
  await form.getByRole("button", { name: "Save income" }).click();
  await expect(form.getByText("Fill the gap in Fun?")).toBeVisible();
  await form.getByRole("button", { name: "Set aside $20" }).click();
  await expect(form).toBeHidden();
  await expect(page.getByText("February is $20 short")).toBeHidden();
  await expect(marker).toBeHidden();
});

test("asks about leftovers in place of the budgets on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setDate(page, "2027-01-12");
  await setUp(page, { wallets: [["Main Bank", "500"]] });
  await addBudget(page, "Food", "100", "Main Bank");

  await setDate(page, "2027-02-01");
  await page.goto("/app/budgets");
  await expect(page.getByRole("heading", { name: "$100 left over" })).toBeVisible();
  await page.getByRole("link", { name: /^Food.*\$100 left from January/ }).click();
  await expect(page.getByRole("heading", { name: "January leftovers" })).toBeVisible();
  // Nothing covers the confirm button.
  await expect(page.getByRole("navigation")).toBeHidden();
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText("Left to spend")).toBeVisible();
  await expect(page.getByRole("button", { name: "Food" })).toBeVisible();
});

test("looks back at a past month", async ({ page }) => {
  await setDate(page, "2027-01-12");
  await setUp(page, { wallets: [["Main Bank", "500"]] });
  await addBudget(page, "Food", "100", "Main Bank");
  await addRecord(page, "expense", "120");

  await setDate(page, "2027-02-01");
  await page.goto("/app/budgets");
  await page.getByRole("link", { name: "Past months" }).click();
  await expect(page.getByRole("heading", { name: "January 2027" })).toBeVisible();
  await expect(page.getByText("$20 over")).toBeVisible();
  await expect(page.getByText("Spent $120 of $100")).toBeVisible();
});

test("a one-time budget can only return its leftover, and then leaves", async ({ page }) => {
  await setDate(page, "2027-01-12");
  await setUp(page);
  await page.goto("/app/budgets?form=budget");
  await page.getByLabel("Budget name").fill("Trip");
  await page.getByLabel("Amount each month").fill("300");
  await expect(page.getByText("At month end, suggest")).toBeVisible();
  await page.getByText("Just once").click();
  await expect(page.getByText("At month end, suggest")).toBeHidden();
  await page.getByRole("button", { name: "Choose wallets" }).click();
  await page.getByRole("spinbutton", { name: "Main Bank" }).fill("300");
  await page.getByRole("button", { name: "Set aside $300" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();

  await setDate(page, "2027-02-01");
  await page.goto("/app/budgets");
  await page.getByRole("link", { name: "Review leftovers" }).click();
  const choice = page.getByRole("radiogroup", { name: "What to do with Trip" });
  await expect(choice.getByRole("radio")).toHaveCount(1);
  await expect(choice.getByRole("radio", { name: "Return to free" })).toBeChecked();
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByRole("heading", { name: "No budgets yet" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Review leftovers" })).toBeHidden();
  await page.getByRole("link", { name: "Wallets" }).click();
  await expect(page.getByRole("main").getByText("$1,000 free").first()).toBeVisible();
});
