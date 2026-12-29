import { test, expect } from "@playwright/test";
import { credentials, confirmationLink, origin } from "../helpers/local-auth";

test("Google-only auth UI, confirmation, mobile onboarding, profile edit, and logout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const fields = credentials("mobile");

  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Continue with Google", exact: true })).toBeVisible();
  await expect(page.locator("input")).toHaveCount(0);

  await page.goto("/signup");
  await expect(page.getByRole("button", { name: "Continue with Google", exact: true })).toBeVisible();
  await expect(page.locator("input")).toHaveCount(0);

  for (const route of ["/forgot-password", "/reset-password"]) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/login$/);
  }

  // Test-only loopback signup API sets up a verified account for the mobile onboarding flow.
  const signup = await page.request.post("/api/auth/signup", { data: fields, headers: { origin } });
  expect(signup.status()).toBe(201);
  expect((await signup.json()).data.verificationRequired).toBe(true);
  await page.goto(await confirmationLink(fields.email));
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByLabel("Display name").fill("Mobile Student");
  await page.getByLabel("About you", { exact: false }).fill("Learning together.");
  await page.getByRole("button", { name: "Use my device timezone" }).click();
  await page.getByRole("button", { name: "Finish setup" }).click();
  await expect(page.getByRole("heading", { name: "Welcome, Mobile Student" })).toBeVisible();
  const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflows).toBe(false);
  await page.getByRole("link", { name: "Edit profile" }).click();
  await page.getByLabel("About you", { exact: false }).fill("An updated introduction.");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByRole("status")).toHaveText("Your profile is saved.");
  await page.reload();
  await expect(page.getByLabel("About you", { exact: false })).toHaveValue("An updated introduction.");
  await page.locator("summary").filter({ hasText: "Menu" }).click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/login$/);
  // Confirm session works after signing back in via test-only loopback API.
  expect((await page.request.post("/api/auth/login", { data: fields, headers: { origin } })).status()).toBe(200);
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Welcome, Mobile Student" })).toBeVisible();
  await expect(page.getByText("An updated introduction.", { exact: true })).toBeVisible();
});
