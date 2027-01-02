import { expect, test } from "@playwright/test";
import { addBudget, setDate, setUp } from "./app";

test("creates, funds and deletes a budget", async ({ page }) => {
  await setUp(page, {
    wallets: [
      ["Main Bank", "1000"],
      ["Cash", "100"],
    ],
  });
  await page.getByRole("link", { name: "Budgets" }).click();
  await page.getByRole("button", { name: "New budget" }).click();
  await page.getByLabel("Budget name").fill("Food");
  await page.getByLabel("Amount each month").fill("600");
  await page.getByRole("button", { name: "Choose wallets" }).click();

  const form = page.getByRole("dialog", { name: "Fund Food" });
  await form.getByRole("spinbutton", { name: "Main Bank" }).fill("500");
  await form.getByRole("button", { name: "More from Cash" }).click();
  await expect(form.getByText("$80 free")).toBeVisible();
  await expect(form.getByText("Target $600 · $80 to go")).toBeVisible();
  await form.getByRole("button", { name: "Set aside $520" }).click();
  await expect(form).toBeHidden();

  const card = page.getByRole("main");
  await expect(card.getByText("left of $520")).toBeVisible();
  await expect(card.getByText("$80 to go")).toBeVisible();

  await page.getByRole("button", { name: "Food" }).click();
  await page.getByRole("button", { name: "Edit budget" }).click();
  await page.getByRole("button", { name: "Delete budget" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete budget" }).click();
  await expect(page.getByRole("heading", { name: "No budgets yet" })).toBeVisible();
});

test("never sets aside more than a wallet has free", async ({ page }) => {
  await setUp(page, { wallets: [["Cash", "100"]] });
  await page.goto("/app/budgets?form=budget");
  await page.getByLabel("Budget name").fill("Fun");
  await page.getByLabel("Amount each month").fill("300");
  await page.getByLabel("Amount each month").press("Enter");
  await page.getByRole("spinbutton", { name: "Cash" }).fill("300");
  await expect(page.getByRole("button", { name: "Set aside $100" })).toBeVisible();
});

test("lowering a wallet's amount releases it", async ({ page }) => {
  await setUp(page);
  await addBudget(page, "Food", "600", "Main Bank");
  await page.getByRole("button", { name: "Food" }).click();
  await page.getByRole("button", { name: "Change funds" }).click();
  const form = page.getByRole("dialog", { name: "Fund Food" });
  await form.getByRole("spinbutton", { name: "Main Bank" }).fill("200");
  await form.getByRole("button", { name: "Set aside $200" }).click();
  await expect(form).toBeHidden();
  await page.getByRole("link", { name: "Wallets" }).click();
  await expect(page.getByRole("main").getByText("$800 free · $200 budgeted").first()).toBeVisible();
});

test("a top-up keeps the monthly split, until the fill is turned off", async ({ page }) => {
  await setDate(page, "2027-01-12");
  await setUp(page);
  await addBudget(page, "Food", "100", "Main Bank");
  await page.getByRole("button", { name: "Food" }).click();
  const form = page.getByRole("dialog", { name: "Fund Food" });
  const fund = page.getByRole("button", { name: "Change funds" });
  await fund.click();
  await expect(
    form.getByRole("switch", { name: "Use these amounts every month" }),
  ).not.toBeChecked();
  await expect(form.getByText(/^Already repeats \$100 each month/)).toBeVisible();
  await form.getByRole("spinbutton", { name: "Main Bank" }).fill("150");
  await form.getByRole("button", { name: "Set aside $150" }).click();
  await expect(form).toBeHidden();

  // Still the first $100, not the top-up.
  await page.getByRole("button", { name: "Edit budget" }).click();
  const edit = page.getByRole("dialog", { name: "Edit budget" });
  await expect(edit.getByRole("switch", { name: "Fill $100 every month" })).toBeChecked();
  await edit.getByText("Fill $100 every month").click();
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(edit).toBeHidden();
  await fund.click();
  await expect(
    form.getByRole("switch", { name: "Repeat this split every month" }),
  ).not.toBeChecked();

  await setDate(page, "2027-02-01");
  await page.goto("/app/budgets");
  await page.getByRole("button", { name: "Food" }).click();
  await expect(page.getByText("No wallet has set money aside yet.")).toBeVisible();
});
