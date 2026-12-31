import { expect, type Page } from "@playwright/test";

export type SetupOptions = {
  name?: string;
  currency?: string;
  /** Name and opening balance. */
  wallets?: [name: string, balance: string][];
};

/** Opens the app for the first time and goes through the setup. */
export async function setUp(
  page: Page,
  { name = "Alex", currency, wallets = [["Main Bank", "1000"]] }: SetupOptions = {},
) {
  await page.goto("/");
  await page.getByLabel("Your name").fill(name);
  if (currency) await page.getByText(currency).click();
  for (const [index, [wallet, balance]] of wallets.entries()) {
    if (index > 0) await page.getByRole("button", { name: "Add another wallet" }).click();
    await page.getByLabel("Wallet name").nth(index).fill(wallet);
    await page.getByLabel("Balance today").nth(index).fill(balance);
  }
  await page.getByRole("button", { name: "Start budgeting" }).click();
  await expect(page.getByRole("heading", { name: `Hello${name && `, ${name}`}` })).toBeVisible();
}
