import { expect, test } from "@playwright/test";
import { addBudget, addRecord, setDate, setUp } from "./app";

test("changes settings, which all save by themselves", async ({ page }) => {
  await setDate(page, "2027-01-28");
  await setUp(page, { wallets: [["Main Bank", "2400"]] });
  await page.getByRole("link", { name: "Settings" }).click();

  await page.getByLabel("Your name").fill("Kim");
  await page.getByText("IDR (Rp)").click();
  await page.getByText("25th (payday)").click();
  // On January 28 a start on the 25th would already be next month.
  await expect(page.getByText("Your next month starts on Feb 25.")).toBeVisible();
  await page.getByText("Dark", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.reload();
  await expect(page.getByLabel("Your name")).toHaveValue("Kim");
  await page.getByRole("link", { name: "Home" }).click();
  await expect(page.getByRole("heading", { name: "Hello, Kim" })).toBeVisible();
  await expect(page.getByRole("main").getByText("Rp 2,400").first()).toBeVisible();

  await page.goBack();
  await page.getByText("Hide amounts").click();
  await expect(page.getByRole("switch", { name: "Hide amounts" })).toBeChecked();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("heading", { name: "Hello, Kim" })).toBeVisible();
  await expect(page.getByRole("main").getByText("2,400")).toHaveCount(0);
});

test("locks the currency after the first record", async ({ page }) => {
  await setUp(page);
  await addBudget(page, "Food", "100", "Main Bank");
  await addRecord(page, "expense", "20");
  await page.goto("/settings");
  await expect(page.getByText("Locked once you have records")).toBeVisible();
  await expect(page.getByText("IDR (Rp)")).toBeHidden();
});
