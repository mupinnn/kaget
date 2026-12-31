import { expect, test } from "@playwright/test";
import { setUp } from "./app";

test("creates a goal, locks money in it and deletes it", async ({ page }) => {
  await setUp(page);
  await page.getByRole("link", { name: "Goals" }).click();
  await page.getByRole("button", { name: "New goal" }).click();
  await page.getByLabel("Goal name").fill("New laptop");
  await page.getByLabel("Target amount").fill("1500");
  await page.getByRole("button", { name: "Add first money" }).click();

  await page.getByRole("spinbutton", { name: "Main Bank" }).fill("400");
  await expect(page.getByText("$1,100 left after this")).toBeVisible();
  await page.getByRole("button", { name: "Lock $400" }).click();
  await expect(page.getByText("$1,100 to go · from Main Bank")).toBeVisible();

  // Locked money isn't free.
  await page.getByRole("link", { name: "Wallets" }).click();
  await expect(page.getByRole("main").getByText("$600 free · $400 locked").first()).toBeVisible();

  await page.getByRole("link", { name: "Goals" }).click();
  await page.getByRole("button", { name: "New laptop" }).click();
  await page.getByRole("button", { name: "Edit goal" }).click();
  await page.getByRole("button", { name: "Delete goal and release $400" }).click();
  await expect(page.getByText("$400 returns to free money in Main Bank.")).toBeVisible();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete goal" }).click();
  await expect(page.getByRole("heading", { name: "No goals yet" })).toBeVisible();
});

test("withdraws into another wallet and records the transfer", async ({ page }) => {
  await setUp(page, {
    wallets: [
      ["Main Bank", "1000"],
      ["Cash", "100"],
    ],
  });
  await page.goto("/goals?form=goal");
  await page.getByLabel("Goal name").fill("Trip");
  await page.getByLabel("Target amount").fill("900");
  await page.getByRole("button", { name: "Add first money" }).click();
  await page.getByRole("spinbutton", { name: "Main Bank" }).fill("400");
  await page.getByRole("button", { name: "Lock $400" }).click();

  await page.getByRole("button", { name: "Trip" }).click();
  await page.getByRole("button", { name: "Withdraw" }).click();
  const form = page.getByRole("dialog", { name: "Withdraw from Trip?" });
  await form.getByText("Custom", { exact: true }).click();
  await form.getByLabel("Custom amount").fill("450");
  await expect(form.getByText("Only $400 is in this goal")).toBeVisible();
  await form.getByLabel("Custom amount").fill("50");
  await form.getByText("Cash", { exact: true }).click();
  await expect(form.getByText(/^Move \$50 from Main Bank to Cash in real life/)).toBeVisible();
  await form.getByRole("button", { name: "Withdraw $50" }).click();
  await expect(form).toBeHidden();
  await expect(page.getByRole("main").getByText("$550 to go · from Main Bank")).toBeVisible();

  await page.getByRole("link", { name: "Wallets" }).click();
  await page.getByRole("button", { name: "Cash", exact: true }).click();
  await expect(page.getByText("Transfer from Main Bank")).toBeVisible();
});
