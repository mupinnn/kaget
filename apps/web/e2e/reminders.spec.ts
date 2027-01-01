import { chromium, expect, type Page, test } from "@playwright/test";
import { setUp } from "./app";

const savedSettings = (page: Page) =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const opening = indexedDB.open("kaget");
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const reading = opening.result
            .transaction("settings")
            .objectStore("settings")
            .get("settings");
          reading.onsuccess = () => resolve(reading.result);
          reading.onerror = () => reject(reading.error);
        };
      }),
  );

test("explains why reminders are off when KaGet isn't installed", async ({ page }) => {
  await setUp(page);
  await page.goto("/app/settings");
  const toggle = page.getByRole("switch", { name: "Daily reminder to record" });
  await expect(toggle).toBeDisabled();
  await expect(toggle).toHaveAccessibleDescription("Needs KaGet installed from Chrome");
});

test("shows a reminder when nothing was recorded", async ({ baseURL }) => {
  const origin = String(baseURL);
  // Periodic sync needs the full browser and a normal profile. Test pages are incognito.
  const context = await chromium.launchPersistentContext("", { channel: "chromium", baseURL });
  try {
    const page = await context.newPage();
    await context.grantPermissions(["notifications"], { origin });
    const client = await context.newCDPSession(page);
    // Chrome grants this to installed apps.
    await client.send("Browser.setPermission", {
      origin,
      permission: { name: "periodic-background-sync" },
      setting: "granted",
    });
    await setUp(page);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.goto("/app/settings");
    await page.getByText("Daily reminder to record").click();
    // The checkbox flips at the click, before it is saved, so look at what the worker will read.
    await expect.poll(() => savedSettings(page)).toMatchObject({ remindDaily: true });

    const registration = new Promise<string>((resolve) => {
      client.on("ServiceWorker.workerRegistrationUpdated", ({ registrations }) => {
        const [first] = registrations;
        if (first) resolve(first.registrationId);
      });
    });
    await client.send("ServiceWorker.enable");
    await client.send("ServiceWorker.dispatchPeriodicSyncEvent", {
      origin,
      registrationId: await registration,
      tag: "kaget-reminders",
    });
    const titles = () =>
      page.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready;
        const shown = await registration.getNotifications();
        return shown.map((notification) => notification.title);
      });
    await expect.poll(titles).toEqual([expect.stringMatching(/^Anything to record/)]);
  } finally {
    await context.close();
  }
});
