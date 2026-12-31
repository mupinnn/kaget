import { expect, type Page, test } from "@playwright/test";
import { setUp } from "./app";

const record = (page: Page) => page.getByRole("dialog", { name: "Record" });

test("records income with a new source", async ({ page }) => {
  await setUp(page);
  await page.getByRole("link", { name: "Record", exact: true }).click();
  await record(page).getByText("Income", { exact: true }).click();
  await record(page).getByLabel("Amount").fill("250.5");
  await record(page).getByRole("button", { name: "+ Add income source" }).click();
  await record(page).getByLabel("New income source").fill("Tutoring");
  await record(page).getByLabel("New income source").press("Enter");
  await expect(record(page).getByRole("radio", { name: "Tutoring" })).toBeChecked();
  await record(page).getByLabel("Amount").press("Enter");
  await expect(record(page)).toBeHidden();

  await page.getByRole("link", { name: "Wallets" }).click();
  await page.getByRole("button", { name: "Main Bank" }).click();
  await expect(page.getByText("Tutoring")).toBeVisible();
  await expect(page.getByText("+$250.50")).toBeVisible();
});
