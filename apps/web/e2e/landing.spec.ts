import { expect, test } from "@playwright/test";
import { setDate, setUp } from "./app";

test("leads from the landing page into the app", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: "KaGet home screen with sample data" })).toBeVisible();
  await page.getByRole("link", { name: "Open KaGet" }).first().click();
  await expect(page).toHaveURL(/\/app\/setup$/);

  await setUp(page);
  await expect(page).toHaveURL(/\/app\/dashboard$/);
  // It stays there for people who already use KaGet.
  await page.goto("/");
  await page.getByRole("link", { name: "Open KaGet" }).first().click();
  await expect(page.getByRole("heading", { name: "Hello, Alex" })).toBeVisible();
});

test("fits the landing page on small screens", async ({ page }) => {
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    for (const phone of await page.getByRole("img").all()) {
      const box = await phone.boundingBox();
      expect(box?.x).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width);
    }
  }
});

test("opens the answers on the landing page", async ({ page }) => {
  await page.goto("/");
  const answer = page.getByText("One currency for now.");
  await expect(answer).toBeHidden();
  await page.getByRole("button", { name: "Can I use more than one currency?" }).click();
  await expect(answer).toBeVisible();
});

test("starts with the text on the left, then switches sides", async ({ page }) => {
  await page.goto("/");
  const left = async (name: string) =>
    (await page.getByRole("heading", { name }).boundingBox())?.x ?? 0;
  expect(await left("One budget, many wallets")).toBeLessThan(await left("Goals that stay put"));
});

test("switches the landing page's theme and remembers it", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Dark theme", exact: true });
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  const light = await background();

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  expect(await background()).not.toBe(light);
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  // The app starts with it.
  await page.getByRole("link", { name: "Open KaGet" }).first().click();
  await expect(page.getByLabel("Your name")).toBeVisible();
  expect(await background()).not.toBe(light);
  await setUp(page);
  expect(await background()).not.toBe(light);

  // From then on it has its own, in Settings.
  await page.goto("/");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("link", { name: "Open KaGet" }).first().click();
  await expect(page.getByRole("heading", { name: "Hello, Alex" })).toBeVisible();
  expect(await background()).not.toBe(light);
});

test("follows the device's theme until the visitor picks one", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Dark theme", exact: true });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
});

test("shows the current year in the footer", async ({ page }) => {
  await setDate(page, "2031-05-01");
  await page.goto("/");
  await expect(page.getByText("© 2031 KaGet: Kawan Budget.")).toBeVisible();
});
