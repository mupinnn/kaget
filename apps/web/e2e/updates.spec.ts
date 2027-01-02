import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { test as base, expect, type Page } from "@playwright/test";
import { setUp } from "./app";

const DIST = join(import.meta.dirname, "../dist");
const types: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webmanifest": "application/manifest+json",
};

type Host = {
  url: string;
  /** Puts a second build online. A broken one never takes over. */
  deploy: (options?: { broken?: boolean }) => void;
};

/** Hosts the build at its own address, so a test can replace it. */
const test = base.extend<{ host: Host }>({
  // biome-ignore lint/correctness/noEmptyPattern: Playwright needs the pattern
  host: async ({}, use) => {
    let deployed: { broken?: boolean } | undefined;
    const server = createServer(async (request, response) => {
      const path = new URL(request.url ?? "/", "http://localhost").pathname;
      const file = extname(path) ? path : "/index.html";
      const type = types[extname(file)] ?? "application/octet-stream";
      try {
        let body: string | Buffer = await readFile(join(DIST, file));
        if (deployed && file === "/index.html")
          body = `${body}`.replace("<head>", '<head><meta name="build" content="2">');
        if (deployed && file === "/sw.js") {
          body = `${body}`.replace(/"[0-9a-f]+"(,"?url"?:"index\.html")/, '"second"$1');
          if (deployed.broken) body = body.replace("SKIP_WAITING", "IGNORED");
        }
        response.writeHead(200, { "content-type": type, "cache-control": "no-cache" }).end(body);
      } catch {
        response.writeHead(404).end();
      }
    });
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const address = server.address();
    const port = typeof address === "object" && address?.port;
    await use({
      url: `http://localhost:${port}`,
      deploy: (options = {}) => {
        deployed = options;
      },
    });
    server.closeAllConnections();
    server.close();
  },
  baseURL: ({ host }, use) => use(host.url),
});

const offlineToast = (page: Page) => page.getByRole("status", { name: "Ready to use offline" });
const updateToast = (page: Page) => page.getByRole("status", { name: "Update available" });
const secondBuild = (page: Page) => page.locator('meta[name="build"]');

/** Comes back to the app two hours later. */
async function returnLater(page: Page) {
  await page.evaluate(() => {
    const later = Date.now() + 2 * 60 * 60 * 1000;
    Date.now = () => later;
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

test("says once that the app works offline", async ({ page }) => {
  await page.goto("/app");
  await expect(offlineToast(page)).toBeVisible();
  await expect(offlineToast(page)).toBeHidden({ timeout: 8000 });
  await setUp(page);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Hello" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(offlineToast(page)).toBeHidden();
});

test("waits with the offline message until the app is opened", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect(offlineToast(page)).toBeHidden();
  await page.goto("/app");
  await expect(offlineToast(page)).toBeVisible();
});

test("updates every open tab, even with a form open", async ({ page, context, host }) => {
  await setUp(page);
  await page.goto("/app/records?form=record&type=expense");
  const form = page.getByRole("dialog", { name: "Record" });
  await form.getByLabel("Amount").fill("12");
  const other = await context.newPage();
  await other.goto("/app/budgets");
  await expect(other.getByRole("heading", { name: "Budgets", exact: true })).toBeVisible();

  host.deploy();
  await page.bringToFront();
  await page.reload();
  await expect(secondBuild(page)).toHaveCount(0);
  await expect(updateToast(page)).toBeVisible();
  await expect(form).toBeVisible();

  await page.getByRole("button", { name: "Update", exact: true }).click();
  await expect(secondBuild(page)).toHaveCount(1);
  await expect(secondBuild(other)).toHaveCount(1);
  await expect(updateToast(page)).toBeHidden();
});

test("updates in the tab of the very first visit", async ({ page, host }) => {
  await setUp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  host.deploy();
  await returnLater(page);
  await page.getByRole("button", { name: "Update", exact: true }).click();
  await expect(secondBuild(page)).toHaveCount(1);
});

test("offers a dismissed update again at the next open", async ({ page, host }) => {
  await setUp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  host.deploy();
  await page.goto("/app/budgets?form=budget");
  await updateToast(page).getByRole("button", { name: "Dismiss" }).click();
  await expect(updateToast(page)).toBeHidden();
  await expect(page.getByRole("dialog", { name: "New budget" })).toBeVisible();
  await page.reload();
  await expect(updateToast(page)).toBeVisible();
});

test("says when an update does not work", async ({ page, host }) => {
  await setUp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  host.deploy({ broken: true });
  await page.reload();
  await page.getByRole("button", { name: "Update", exact: true }).click();
  await expect(page.getByRole("status", { name: "Updating…" })).toBeVisible();
  const failed = page.getByRole("alert", { name: "Could not update" });
  await expect(failed).toBeVisible({ timeout: 15_000 });
  await failed.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("status", { name: "Updating…" })).toBeVisible();
});

test("looks for a new version at most once an hour", async ({ page }) => {
  await page.addInitScript(() => {
    const checks = { count: 0 };
    Object.assign(window, { checks });
    ServiceWorkerRegistration.prototype.update = async function () {
      checks.count++;
      return this;
    };
  });
  const checks = () =>
    page.evaluate(() => (window as unknown as { checks: { count: number } }).checks.count);
  await setUp(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(await checks()).toBe(0);
  await returnLater(page);
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(await checks()).toBe(1);
});

test.describe("without the stored app", () => {
  test.use({ serviceWorkers: "block" });

  test("reloads when a part of the app is gone", async ({ page }) => {
    await setUp(page);
    let gone = true;
    await page.route(/assets\/goals/, (route) => (gone ? route.abort() : route.continue()));
    page.on("load", () => {
      gone = false;
    });
    const reloaded = page.waitForEvent("load");
    await page.getByRole("link", { name: "Goals" }).click();
    await reloaded;
    await page.goto("/app/goals");
    await expect(page.getByRole("heading", { name: "Goals", exact: true })).toBeVisible();
  });
});
