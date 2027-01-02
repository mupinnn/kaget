import { expect, test } from "@playwright/test";
import { addRecord, setUp } from "./app";

test("opens and saves without a connection", async ({ page, context }) => {
  await setUp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);

  await context.setOffline(true);
  await page.goto("/app/records");
  await expect(page.getByRole("heading", { name: "Records" })).toBeVisible();
  await addRecord(page, "income", "50");
  await page.goto("/app/wallets");
  await expect(page.getByRole("main").getByText("$1,050").first()).toBeVisible();
});

test("can be installed", async ({ page }) => {
  await page.goto("/app");
  const client = await page.context().newCDPSession(page);
  const { errors } = await client.send("Page.getAppManifest");
  expect(errors).toEqual([]);
  await page.evaluate(() => navigator.serviceWorker.ready);
  const { installabilityErrors } = await client.send("Page.getInstallabilityErrors");
  expect(installabilityErrors).toEqual([]);
});

test("reads a help page without a connection", async ({ page, context }) => {
  await setUp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.goto("/app/settings");
  await page.getByRole("button", { name: "Help" }).click();
  await page.getByRole("button", { name: "Record money" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Record money" })).toBeVisible();
  await expect(page.getByText("This page is not written yet.")).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Help" })).toBeVisible();
});
