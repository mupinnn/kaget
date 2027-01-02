import { expect, test } from "@playwright/test";
import { addBudget, setUp } from "./app";

test("adds, corrects and deletes a wallet", async ({ page }) => {
  await setUp(page);
  await page.getByRole("link", { name: "Wallets" }).click();
  await page.getByRole("button", { name: "Add wallet" }).click();

  const form = page.getByRole("dialog", { name: "New wallet" });
  await form.getByLabel("Wallet name").fill("Cash");
  await form.getByText("Cash", { exact: true }).click();
  await form.getByLabel("Opening balance").fill("180");
  // Enter saves.
  await form.getByLabel("Opening balance").press("Enter");
  await expect(form).toBeHidden();
  await expect(page.getByRole("main").getByText("$1,180", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Cash", exact: true }).click();
  await expect(page).toHaveURL(/\/app\/wallets\/.+/);
  await page.getByRole("button", { name: "Edit wallet" }).click();
  await page.getByLabel("Current balance").fill("150");
  await page.getByRole("button", { name: "Save wallet" }).click();
  await expect(page.getByText("Balance adjustment")).toBeVisible();
  await expect(page.getByText("−$30.00")).toBeVisible();

  await page.getByRole("button", { name: "Edit wallet" }).click();
  await page.getByRole("button", { name: "Delete wallet" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete wallet" }).click();
  await expect(page.getByRole("button", { name: "Cash", exact: true })).toBeHidden();
  await expect(page.getByText("Total in 1 wallet")).toBeVisible();
});

test("shows a wallet on its own screen on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setUp(page);
  await page.goto("/app/wallets");
  await page.getByRole("button", { name: "Main Bank" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Main Bank" })).toBeVisible();
  await page.getByRole("button", { name: "Edit wallet" }).click();
  await expect(page.getByRole("dialog", { name: "Edit wallet" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Wallets" })).toBeVisible();
});

test("refuses a balance below what is set aside", async ({ page }) => {
  await setUp(page);
  await addBudget(page, "Food", "600", "Main Bank");
  await page.goto("/app/wallets");
  await page.getByRole("button", { name: "Main Bank" }).click();
  await page.getByRole("button", { name: "Edit wallet" }).click();
  const balance = page.getByLabel("Current balance");
  await balance.fill("500");
  await page.getByRole("button", { name: "Save wallet" }).click();
  await expect(balance).toHaveAccessibleDescription(/^\$600 is set aside for budgets and goals/);
  await expect(page.getByRole("button", { name: "Save wallet" })).toBeHidden();

  // Typing again brings the save button back.
  await balance.fill("550");
  await page.getByRole("button", { name: "Save wallet" }).click();
  await page.getByRole("button", { name: "See what is set aside" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByText("Where this money belongs")).toBeVisible();
});

test("an adjustment shows the balance before and after", async ({ page }) => {
  await setUp(page, { wallets: [["Cash", "183"]] });
  await page.goto("/app/wallets");
  await page.getByRole("button", { name: "Cash" }).click();
  await page.getByRole("button", { name: "Edit wallet" }).click();
  await page.getByLabel("Current balance").fill("180");
  await page.getByRole("button", { name: "Save wallet" }).click();
  await page.getByRole("button", { name: "Balance adjustment" }).click();
  await expect(page.getByText("Balance before$183.00")).toBeVisible();
  await expect(page.getByText("Balance after$180.00")).toBeVisible();
});

for (const [device, level, viewport] of [
  ["desktop", 2, { width: 1280, height: 800 }],
  ["phone", 1, { width: 390, height: 844 }],
] as const) {
  test(`opens a budget and a goal from the wallet on a ${device}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await setUp(page);
    await addBudget(page, "Food", "600", "Main Bank");
    await page.goto("/app/goals?form=goal");
    await page.getByLabel("Goal name").fill("Trip");
    await page.getByLabel("Target amount").fill("500");
    await page.getByRole("button", { name: "Add first money" }).click();
    await page.getByRole("spinbutton", { name: "Main Bank" }).fill("100");
    await page.getByRole("button", { name: "Lock $100" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();

    await page.goto("/app/wallets");
    await page.getByRole("button", { name: "Main Bank" }).click();
    await page.getByRole("button", { name: /^Food\s*Budget/ }).click();
    await expect(page).toHaveURL(/\/app\/budgets\/.+/);
    await expect(page.getByRole("heading", { level, name: "Food" })).toBeVisible();

    await page.goBack();
    await page.getByRole("button", { name: /^Trip\s*Locked/ }).click();
    await expect(page).toHaveURL(/\/app\/goals\/.+/);
    await expect(page.getByRole("heading", { level, name: "Trip" })).toBeVisible();
  });
}
