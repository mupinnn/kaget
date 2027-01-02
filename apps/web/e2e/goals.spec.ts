import { expect, test } from "@playwright/test";
import { setUp } from "./app";

test("creates a goal, locks money in it and deletes it", async ({ page }) => {
  await setUp(page);
  await page.getByRole("link", { name: "Goals" }).click();
  await page.getByRole("button", { name: "New goal" }).click();
  await page.getByLabel("Goal name").fill("New laptop");
  await page.getByLabel("Target amount").fill("1500");
  await page.getByRole("button", { name: "Add first money" }).click();

  await page.getByRole("spinbutton", { name: "Main Bank" }).fill("400");
  await expect(page.getByText("$1,100 left after this")).toBeVisible();
  await page.getByRole("button", { name: "Lock $400" }).click();
  await expect(page.getByText("$1,100 to go · from Main Bank")).toBeVisible();

  // Locked money isn't free.
  await page.getByRole("link", { name: "Wallets" }).click();
  await expect(page.getByRole("main").getByText("$600 free · $400 locked").first()).toBeVisible();

  await page.getByRole("link", { name: "Goals" }).click();
  await page.getByRole("button", { name: "New laptop" }).click();
  await page.getByRole("button", { name: "Edit goal" }).click();
  await page.getByRole("button", { name: "Delete goal and release $400" }).click();
  await expect(page.getByText("$400 returns to free money in Main Bank.")).toBeVisible();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete goal" }).click();
  await expect(page.getByRole("heading", { name: "No goals yet" })).toBeVisible();
});

for (const [width, height] of [
  [320, 568],
  [667, 375],
] as const) {
  test(`picks and removes a target date on a ${width}x${height} phone`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await setUp(page);
    await page.goto("/app/goals?form=goal");
    const date = page.getByLabel("Target date, optional");
    const nextMonth = page.getByRole("button", { name: "Next month" });

    await date.click();
    await expect(nextMonth).toBeInViewport({ ratio: 1 });
    await nextMonth.click();
    await page.getByRole("button", { name: / 28, / }).click();
    await expect(date).toHaveValue(/\/28\//);

    await date.click();
    await expect(nextMonth).toBeInViewport({ ratio: 1 });
    await page.getByRole("button", { name: "Remove date" }).click();
    await expect(date).toHaveValue("");
  });
}

test("withdraws into another wallet and records the transfer", async ({ page }) => {
  await setUp(page, {
    wallets: [
      ["Main Bank", "1000"],
      ["Cash", "100"],
    ],
  });
  await page.goto("/app/goals?form=goal");
  await page.getByLabel("Goal name").fill("Trip");
  await page.getByLabel("Target amount").fill("900");
  await page.getByRole("button", { name: "Add first money" }).click();
  await page.getByRole("spinbutton", { name: "Main Bank" }).fill("400");
  await page.getByRole("button", { name: "Lock $400" }).click();

  await page.getByRole("button", { name: "Trip" }).click();
  await page.getByRole("button", { name: "Withdraw" }).click();
  const form = page.getByRole("dialog", { name: "Withdraw from Trip?" });
  await form.getByText("Custom", { exact: true }).click();
  await form.getByLabel("Custom amount").fill("450");
  await expect(form.getByText("Only $400 is in this goal")).toBeVisible();
  await form.getByLabel("Custom amount").fill("50");
  await form.getByText("Cash", { exact: true }).click();
  await expect(form.getByText(/^Move \$50 from Main Bank to Cash in real life/)).toBeVisible();
  await form.getByRole("button", { name: "Withdraw $50" }).click();
  await expect(form).toBeHidden();
  await expect(page.getByRole("main").getByText("$550 to go · from Main Bank")).toBeVisible();

  await page.getByRole("link", { name: "Wallets" }).click();
  await page.getByRole("button", { name: "Cash", exact: true }).click();
  await expect(page.getByText("Transfer from Main Bank")).toBeVisible();
});

test("records the purchase of a reached goal", async ({ page }) => {
  await setUp(page, {
    wallets: [
      ["Main Bank", "1000"],
      ["Cash", "100"],
    ],
  });
  await page.goto("/app/goals?form=goal");
  await page.getByLabel("Goal name").fill("Bike");
  await page.getByLabel("Target amount").fill("300");
  await page.getByRole("button", { name: "Add first money" }).click();
  await page.getByRole("spinbutton", { name: "Main Bank" }).fill("250");
  await page.getByRole("spinbutton", { name: "Cash" }).fill("50");
  await page.getByRole("button", { name: "Lock $300" }).click();

  await page.getByRole("button", { name: "Bike" }).click();
  await page.getByRole("button", { name: "Keep it set aside" }).click();
  await expect(page.getByRole("button", { name: "Keep it set aside" })).toBeHidden();
  await page.getByRole("button", { name: "I bought it" }).click();
  await expect(page.getByText(/^Move \$50 from Cash to Main Bank in real life/)).toBeVisible();
  await page.getByRole("button", { name: "Record $300" }).click();
  await expect(page.getByRole("heading", { name: "No goals yet" })).toBeVisible();

  // Deleting the purchase brings the goal back.
  await page.getByRole("link", { name: "Records" }).click();
  await page.getByRole("button", { name: "Bike" }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete record" }).click();
  await expect(page.getByRole("button", { name: "Bike" })).toBeHidden();
  await page.getByRole("link", { name: "Goals" }).click();
  await expect(page.getByText("Goal reached · from Main Bank")).toBeVisible();
});

test("a target below what is saved reaches the goal", async ({ page }) => {
  await setUp(page);
  await page.goto("/app/goals?form=goal");
  await page.getByLabel("Goal name").fill("Bike");
  await page.getByLabel("Target amount").fill("900");
  await page.getByRole("button", { name: "Add first money" }).click();
  await page.getByRole("spinbutton", { name: "Main Bank" }).fill("400");
  await page.getByRole("button", { name: "Lock $400" }).click();
  await page.getByRole("button", { name: "Bike" }).click();
  await page.getByRole("button", { name: "Edit goal" }).click();
  await page.getByLabel("Target amount").fill("300");
  await page.getByRole("button", { name: "Save changes" }).click();
  for (const name of ["I bought it", "Release to free money", "Keep it set aside"]) {
    await expect(page.getByRole("button", { name })).toBeVisible();
  }
});
