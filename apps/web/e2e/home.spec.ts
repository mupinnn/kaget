import { expect, test } from "@playwright/test";
import { addBudget, addRecord, setUp } from "./app";

test("puts budgets beside the wallets on desktop and below them on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await setUp(page);
  await addBudget(page, "Food", "100", "Main Bank");
  await addRecord(page, "expense", "20");
  await page.goto("/");

  const top = async (name: string) =>
    (await page.getByRole("heading", { name, exact: true }).boundingBox())?.y ?? 0;
  await expect(page.getByText("$980 total in 1 wallet · $80 budgeted · $0 locked")).toBeVisible();
  expect(await top("Budgets")).toBeLessThan(await top("My wallets"));
  expect(await top("My wallets")).toBeLessThan(await top("Recent records"));

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("link", { name: "$80 budgeted" })).toBeVisible();
  expect(await top("My wallets")).toBeLessThan(await top("Budgets"));
  expect(await top("Budgets")).toBeLessThan(await top("Recent records"));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("button", { name: "Food" }).first().click();
  await expect(page).toHaveURL(/\/budgets\//);
});
