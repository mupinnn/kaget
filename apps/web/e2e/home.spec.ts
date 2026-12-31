import { expect, test } from "@playwright/test";

test("a new user starts at the setup, styled", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/setup$/);
  const heading = page.getByRole("heading", { name: "Where is your money right now?" });
  await expect(heading).toBeVisible();
  // The font comes from a token that lives in @kaget/ui.
  await expect(heading).toHaveCSS("font-family", /Bricolage Grotesque/);
});
