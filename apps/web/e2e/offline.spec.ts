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
