import { expect, test } from "@playwright/test";
import { setUp } from "./app";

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
