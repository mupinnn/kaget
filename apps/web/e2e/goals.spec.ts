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
