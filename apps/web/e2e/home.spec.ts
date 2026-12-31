import { expect, test } from "@playwright/test";

test("home page is interactive and styled", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "KaGet" })).toBeVisible();

  const button = page.getByRole("button", { name: "Clicked 0 times" });
  // The height comes from a Tailwind class that lives in @kaget/ui.
  await expect(button).toHaveCSS("height", "40px");

  await button.click();
  await expect(page.getByRole("button", { name: "Clicked 1 times" })).toBeVisible();
});
