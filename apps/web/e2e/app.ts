import { expect, type Page } from "@playwright/test";

/** Creates a budget and funds it from one wallet. */
export async function addBudget(page: Page, name: string, amount: string, wallet: string) {
  await page.goto("/app/budgets?form=budget");
  await page.getByLabel("Budget name").fill(name);
  await page.getByLabel("Amount each month").fill(amount);
  await page.getByRole("button", { name: "Choose wallets" }).click();
  await page.getByRole("spinbutton", { name: wallet }).fill(amount);
  await page.getByRole("button", { name: `Set aside $${amount}` }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
}

/** Records something from the form and waits for it to be saved. */
export async function addRecord(page: Page, type: "expense" | "income", amount: string) {
  await page.goto(`/app/records?form=record&type=${type}`);
  const form = page.getByRole("dialog", { name: "Record" });
  await form.getByLabel("Amount").fill(amount);
  await form.getByLabel("Amount").press("Enter");
  await expect(form).toBeHidden();
}

export type SetupOptions = {
  name?: string;
  currency?: string;
  /** Name and opening balance. */
  wallets?: [name: string, balance: string][];
};

/** Moves the clock. Timers keep running, so the app still works. */
export const setDate = (page: Page, date: string) =>
  page.clock.setFixedTime(new Date(`${date}T10:00:00`));

/** Opens the app for the first time and goes through the setup. */
export async function setUp(
  page: Page,
  { name = "Alex", currency, wallets = [["Main Bank", "1000"]] }: SetupOptions = {},
) {
  await page.goto("/app");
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
