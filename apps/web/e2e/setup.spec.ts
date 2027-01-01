import { expect, test } from "@playwright/test";
import { setUp } from "./app";

test("sets up wallets once", async ({ page }) => {
  await setUp(page, {
    wallets: [
      ["Main Bank", "2400"],
      ["Cash", "180"],
    ],
  });
  // The data survives a reload, and the setup doesn't come back.
  await page.goto("/app/setup");
  await expect(page.getByRole("heading", { name: "Hello, Alex" })).toBeVisible();
});

test("adds up the balances and asks for a wallet's name", async ({ page }) => {
  await page.goto("/app");
  await page.getByText("IDR (Rp)").click();
  await page.getByLabel("Balance today").fill("2500000");
  await expect(page.getByRole("status").filter({ hasText: "Rp 2,500,000" })).toBeVisible();

  await page.getByRole("button", { name: "Start budgeting" }).click();
  await expect(page.getByText("Name this wallet")).toBeVisible();
  await expect(page).toHaveURL(/\/app\/setup$/);
});

test("lets the user skip everything", async ({ page }) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Start budgeting" }).click();
  await expect(page.getByRole("heading", { name: "Hello", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Add your first wallet" })).toBeVisible();
});
