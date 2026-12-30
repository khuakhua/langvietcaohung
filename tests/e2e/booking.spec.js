import { test, expect } from "@playwright/test";

test("booking flow, conflict warning, and PIN guard", async ({ page }) => {
  await page.goto(process.env.APP_URL || "http://localhost:3000");
  await expect(page.locator("#heroTitle")).toBeVisible();

  // Select 2026-12-29 which has seeded conflict on Dinner
  await page.getByRole("button", { name: /29\/12/i }).click();
  await expect(page.locator("#conflictBanner")).toContainText(/VV2902|Khả Lạc|conflict/i);

  // Wrong PIN shows alert and keeps Admin hidden
  page.once("dialog", async (d) => {
    expect(d.type()).toBe("prompt");
    await d.accept("999999");
    page.once("dialog", (alertDialog) => alertDialog.accept());
  });
  await page.locator("#btnAdmin").click();
  await expect(page.locator("#adminView")).toHaveClass(/hidden/);

  // Correct PIN 020288 opens Admin
  page.once("dialog", (d) => d.accept("020288"));
  await page.locator("#btnAdmin").click();
  await expect(page.locator("#adminView")).not.toHaveClass(/hidden/);
});
