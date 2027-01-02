import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";
import { addBudget, addRecord, setDate, setUp } from "./app";

const choose = async (page: Page, setting: string, option: string) => {
  await page.getByRole("combobox", { name: setting }).click();
  await page.getByRole("option", { name: option }).click();
};

test("changes settings, which all save by themselves", async ({ page }) => {
  await setDate(page, "2027-01-28");
  await setUp(page, { wallets: [["Main Bank", "2400"]] });
  await page.getByRole("link", { name: "Settings" }).click();

  await page.getByLabel("Your name").fill("Kim");
  await choose(page, "Currency", "IDR (Rp)");
  await choose(page, "Month starts on", "25th (payday)");
  // On January 28 a start on the 25th would already be next month.
  await expect(page.getByText("Your next month starts on Feb 25.")).toBeVisible();
  await choose(page, "Theme", "Dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.reload();
  await expect(page.getByLabel("Your name")).toHaveValue("Kim");
  await page.getByRole("link", { name: "Home" }).click();
  await expect(page.getByRole("heading", { name: "Hello, Kim" })).toBeVisible();
  await expect(page.getByRole("main").getByText("Rp 2,400").first()).toBeVisible();

  await page.goBack();
  await page.getByText("Hide amounts").click();
  await expect(page.getByRole("switch", { name: "Hide amounts" })).toBeChecked();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Hello, Kim" })).toBeVisible();
  await expect(page.getByRole("main").getByText("2,400")).toHaveCount(0);
});

test("locks the currency after the first record", async ({ page }) => {
  await setUp(page);
  await addBudget(page, "Food", "100", "Main Bank");
  await addRecord(page, "expense", "20");
  await page.goto("/app/settings");
  await expect(page.getByText("Locked once you have records")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Currency" })).toBeHidden();
});

test("exports the records as CSV", async ({ page }) => {
  await setDate(page, "2027-01-12");
  await setUp(page);
  await addRecord(page, "income", "50.25");
  await page.goto("/app/settings");
  const saving = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export transactions" }).click();
  const file = await saving;
  expect(file.suggestedFilename()).toBe("kaget-records-2027-01-12.csv");
  expect(await readFile(await file.path(), "utf8")).toContain(
    "2027-01-12,income,50.25,USD,Main Bank",
  );
});

test("backs up and restores everything, also on a new device", async ({ page, browser }) => {
  await setDate(page, "2027-01-12");
  await setUp(page);
  await addRecord(page, "income", "50");
  await page.goto("/app/settings");
  const saving = page.waitForEvent("download");
  await page.getByRole("button", { name: "Back up everything" }).click();
  const backup = await (await saving).path();

  // Something after the backup, which restoring undoes.
  await addRecord(page, "income", "25");
  await page.goto("/app/settings");
  const input = page.getByLabel("Backup file");
  await input.setInputFiles({ name: "photo.json", mimeType: "", buffer: Buffer.from("{}") });
  await expect(page.getByRole("alert")).toHaveText("This is not a KaGet backup.");
  await input.setInputFiles(backup);
  const sheet = page.getByRole("alertdialog", { name: "Replace everything?" });
  await expect(sheet.getByText("1 wallet, 0 budgets, 0 goals")).toBeVisible();
  await sheet.getByRole("button", { name: "Replace with this backup" }).click();
  await expect(page.getByRole("main").getByText("$1,050").first()).toBeVisible();

  const other = await browser.newPage();
  await other.goto("/app");
  await other.getByLabel("Backup file").setInputFiles(backup);
  await other.getByRole("button", { name: "Restore this backup" }).click();
  await expect(other.getByRole("heading", { name: "Hello, Alex" })).toBeVisible();
  await expect(other.getByRole("main").getByText("$1,050").first()).toBeVisible();
  await other.close();
});

test("renames, deletes and adds income sources", async ({ page }) => {
  await setUp(page);
  await addRecord(page, "income", "50");
  await page.goto("/app/settings");
  await page.getByRole("button", { name: "Income sources" }).click();
  const form = page.getByRole("dialog", { name: "Income sources" });

  const salary = form.getByLabel("Name of Salary");
  await salary.fill("gift");
  await salary.press("Enter");
  await expect(salary).toHaveAccessibleDescription("You already have Gift.");
  await salary.fill("Paycheck");
  await salary.press("Enter");
  await expect(form.getByLabel("Name of Paycheck")).toHaveValue("Paycheck");

  await form.getByRole("button", { name: "Delete Freelance" }).click();
  await page.getByRole("button", { name: "Delete source" }).click();
  await expect(form.getByLabel("Name of Freelance")).toBeHidden();
  await form.getByRole("button", { name: "+ Add income source" }).click();
  await form.getByLabel("New income source").fill("Tutoring");
  await form.getByLabel("New income source").press("Enter");
  await expect(form.getByLabel("Name of Tutoring")).toBeVisible();

  // Leaving right after typing saves too.
  await form.getByLabel("Name of Other").fill("Refunds");
  await page.goBack();
  await expect(form).toBeHidden();
  await page.getByRole("button", { name: "Income sources" }).click();
  await expect(form.getByLabel("Name of Refunds")).toBeVisible();

  await page.goto("/app/records");
  await page.getByRole("searchbox").fill("paycheck");
  await expect(page.getByRole("button", { name: /Paycheck/ })).toBeVisible();
});

test("offers to install only where that works", async ({ page }) => {
  await setUp(page);
  await page.goto("/app/settings");
  const row = page.getByRole("button", { name: "Install app" });
  await expect(page.getByRole("button", { name: "Help" })).toBeVisible();
  await expect(row).toBeHidden();

  // Chrome makes no offer in a test, so stand in for it.
  const offer = () => {
    const prompt = async () => {
      document.title = "Asked";
    };
    window.dispatchEvent(Object.assign(new Event("beforeinstallprompt"), { prompt }));
  };
  await page.evaluate(offer);
  await row.click();
  await expect(page).toHaveTitle("Asked");

  await page.evaluate(offer);
  await expect(row).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
  await expect(row).toBeHidden();
});

test("hides installing in the installed app", async ({ page }) => {
  await page.addInitScript(() => {
    const matchMedia = window.matchMedia.bind(window);
    window.matchMedia = (query) =>
      matchMedia(query === "(display-mode: standalone)" ? "all" : query);
  });
  await setUp(page);
  await page.goto("/app/settings");
  await page.evaluate(() => window.dispatchEvent(new Event("beforeinstallprompt")));
  await expect(page.getByRole("button", { name: "Help" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Install app" })).toBeHidden();
});

test.describe("on an iPhone", () => {
  test.use({
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    viewport: { width: 390, height: 844 },
  });

  test("explains how to install", async ({ page }) => {
    await setUp(page);
    await page.goto("/app/settings");
    await page.getByRole("button", { name: "Install app" }).click();
    await expect(page.getByRole("dialog", { name: "Install KaGet" })).toContainText(
      "tap Share, then Add to Home Screen",
    );
  });
});
