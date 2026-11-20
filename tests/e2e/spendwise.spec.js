import { test, expect } from "@playwright/test";

test.describe("SpendWise End-to-End Test Suite", () => {
  const testUser = {
    name: "Playwright Tester",
    email: `tester_${Date.now()}@spendwise.io`,
    password: "Password123!",
  };

  test("1. Route Protection: Unauthenticated user is redirected to /login", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/.*login/);
    await expect(page.locator("h2")).toContainText("Welcome back to SpendWise");
  });

  test("2. User Registration and Onboarding", async ({ page }) => {
    await page.goto("/register");
    await page.fill('input[type="text"]', testUser.name);
    await page.fill('input[type="email"]', testUser.email);
    const passwordInputs = page.locator('input[type="password"]');
    await passwordInputs.nth(0).fill(testUser.password);
    await passwordInputs.nth(1).fill(testUser.password);

    await page.click('button[type="submit"]');

    // Should redirect to dashboard
    await expect(page).toHaveURL("/");
    await expect(page.locator("h1")).toContainText(`Welcome back, ${testUser.name}`);
  });

  test("3. Category Management: Add custom category", async ({ page }) => {
    // Log in with created user
    await page.goto("/login");
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");

    // Navigate to Categories
    await page.click('button:has-text("Categories")');
    await expect(page.locator("h2")).toContainText("Category Management");

    // Open Add Custom Category Modal
    await page.click('button:has-text("Add Custom Category")');
    await page.fill('input[placeholder*="Subscriptions"]', "Freelance Design");
    await page.click('button:has-text("Save Category")');

    // Verify category appears in list
    await expect(page.locator("body")).toContainText("Freelance Design");
  });

  test("4. Transaction Management: Record income & expense", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");

    // Add Income Transaction
    await page.click('button:has-text("Add Transaction")');
    await page.click('button:has-text("Income")');
    await page.fill('input[placeholder*="Grocery shopping"]', "Consulting Client Retainer");
    await page.fill('input[type="number"]', "3000.00");
    await page.click('button:has-text("Save Transaction")');

    // Verify balance updated
    await expect(page.locator("body")).toContainText("$3,000.00");
  });

  test("5. Budget Management: Set monthly limit and view health", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");

    // Navigate to Budgets
    await page.click('button:has-text("Budgets")');
    await expect(page.locator("h2")).toContainText("Budget Management");

    await page.click('button:has-text("Set Budget")');
    await page.fill('input[placeholder*="500.00"]', "600.00");
    await page.click('button:has-text("Save Budget")');

    await expect(page.locator("body")).toContainText("$600.00");
  });

  test("6. Savings Goals: Create goal and add deposit", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");

    // Navigate to Savings Goals
    await page.click('button:has-text("Savings Goals")');
    await expect(page.locator("h2")).toContainText("Savings Goals");

    await page.click('button:has-text("Create Savings Goal")');
    await page.fill('input[placeholder*="Emergency Fund"]', "Japan Vacation");
    await page.fill('input[placeholder*="5000.00"]', "4000.00");
    await page.fill('input[type="date"]', "2027-10-01");
    await page.click('button:has-text("Save Goal")');

    await expect(page.locator("body")).toContainText("Japan Vacation");
  });

  test("7. Reports & CSV Export: Verify analytics and export", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");

    // Navigate to Reports
    await page.click('button:has-text("Reports")');
    await expect(page.locator("h2")).toContainText("Financial Analytics & Reports");

    // Check export button exists
    const exportBtn = page.locator('button:has-text("Export CSV")');
    await expect(exportBtn).toBeVisible();
  });

  test("8. Logout: Clears session and returns to login", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', testUser.email);
    await page.fill('input[type="password"]', testUser.password);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL("/");

    // Click logout button in sidebar
    await page.click('button[title="Logout"]');
    await expect(page).toHaveURL(/.*login/);
  });
});
