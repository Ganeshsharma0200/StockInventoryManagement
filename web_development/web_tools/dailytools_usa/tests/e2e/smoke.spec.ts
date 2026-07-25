import { expect, test } from "@playwright/test";

test("homepage navigates to hourly wage calculator", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Hourly Wage/i }).first().click();
  await expect(page.getByRole("heading", { name: /Hourly Wage Calculator/i })).toBeVisible();
});

test("calculates road trip cost", async ({ page }) => {
  await page.goto("/road-trip-gas-calculator");
  await page.getByRole("button", { name: "Calculate" }).click();
  await expect(page.getByText(/Estimated gas cost/i)).toBeVisible();
});

test("legal links exist", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Privacy Policy" }).click();
  await expect(page.getByRole("heading", { name: "Privacy Policy" })).toBeVisible();
});
