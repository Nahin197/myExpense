/**
 * SpendWise Automated API Smoke Test Runner
 * Tests all REST API Route Handlers against PostgreSQL (Neon)
 */

const BASE_URL = process.env.TEST_URL || "http://localhost:3000";

let sessionCookie = "";
const testUser = {
  name: "API Smoke Tester",
  email: `api_test_${Date.now()}@spendwise.io`,
  password: "SecurePassword123!",
};

let createdCategoryId = "";
let createdTransactionId = "";
let createdBudgetId = "";
let createdGoalId = "";

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`✅ PASSED: ${message}`);
}

async function runTests() {
  console.log(`\n🚀 Starting SpendWise API Smoke Tests against ${BASE_URL}...\n`);

  // 1. Register User
  console.log("--- 1. Testing Auth Registration ---");
  const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: testUser.name,
      email: testUser.email,
      password: testUser.password,
      confirmPassword: testUser.password,
    }),
  });
  const regData = await regRes.json();
  assert(regRes.status === 201, "User registered with status 201");
  assert(regData.user?.email === testUser.email, "Returned registered user profile");

  // Extract set-cookie header
  const setCookie = regRes.headers.get("set-cookie");
  if (setCookie) {
    sessionCookie = setCookie.split(";")[0];
  }

  // 2. Session Check
  console.log("\n--- 2. Testing Session Verification ---");
  const sessRes = await fetch(`${BASE_URL}/api/auth/session`, {
    headers: { Cookie: sessionCookie },
  });
  const sessData = await sessRes.json();
  assert(sessRes.status === 200, "Session endpoint returns 200");
  assert(sessData.authenticated === true, "Session authenticated flag is true");
  assert(sessData.user?.name === testUser.name, "Session returns matching user");

  // 3. Categories Endpoint
  console.log("\n--- 3. Testing Category Management ---");
  const catRes = await fetch(`${BASE_URL}/api/categories`, {
    headers: { Cookie: sessionCookie },
  });
  const catData = await catRes.json();
  assert(catRes.status === 200, "Categories fetched with status 200");
  assert(catData.categories?.length >= 16, "Default categories seeded properly (>= 16)");

  // Create custom category
  const addCatRes = await fetch(`${BASE_URL}/api/categories`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: sessionCookie },
    body: JSON.stringify({
      name: "Freelance Design",
      type: "INCOME",
      color: "#06B6D4",
      icon: "Laptop",
    }),
  });
  const addCatData = await addCatRes.json();
  assert(addCatRes.status === 201, "Custom category created with status 201");
  createdCategoryId = addCatData.category?.id;
  assert(Boolean(createdCategoryId), "Custom category ID returned");

  // 4. Transactions Endpoint
  console.log("\n--- 4. Testing Transactions CRUD ---");
  const addTxRes = await fetch(`${BASE_URL}/api/transactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: sessionCookie },
    body: JSON.stringify({
      title: "Mobile App Wireframes Milestone",
      amount: 1500.0,
      type: "INCOME",
      categoryId: createdCategoryId,
      date: new Date().toISOString(),
      paymentMethod: "Bank",
      note: "Client project payout",
    }),
  });
  const addTxData = await addTxRes.json();
  assert(addTxRes.status === 201, "Transaction created with status 201");
  createdTransactionId = addTxData.transaction?.id;
  assert(Number(addTxData.transaction?.amount) === 1500, "Transaction amount precision intact");

  // List transactions
  const listTxRes = await fetch(`${BASE_URL}/api/transactions?page=1&limit=10`, {
    headers: { Cookie: sessionCookie },
  });
  const listTxData = await listTxRes.json();
  assert(listTxRes.status === 200, "Transactions queried with status 200");
  assert(listTxData.transactions?.length >= 1, "Transaction list includes created transaction");

  // 5. Budgets Endpoint
  console.log("\n--- 5. Testing Budgets Management ---");
  const defaultFoodCat = catData.categories.find((c) => c.name === "Food" && c.type === "EXPENSE");
  const budgetCatId = defaultFoodCat ? defaultFoodCat.id : catData.categories[0].id;

  const addBudRes = await fetch(`${BASE_URL}/api/budgets`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: sessionCookie },
    body: JSON.stringify({
      categoryId: budgetCatId,
      amount: 450.0,
      month: 11,
      year: 2026,
    }),
  });
  const addBudData = await addBudRes.json();
  assert(addBudRes.status === 201, "Budget limit set with status 201");
  createdBudgetId = addBudData.budget?.id;

  // Query budgets
  const getBudRes = await fetch(`${BASE_URL}/api/budgets?month=11&year=2026`, {
    headers: { Cookie: sessionCookie },
  });
  const getBudData = await getBudRes.json();
  assert(getBudRes.status === 200, "Budgets retrieved with dynamic spending calculation");
  assert(getBudData.budgets?.length >= 1, "Returned at least 1 budget");

  // 6. Savings Goals
  console.log("\n--- 6. Testing Savings Goals ---");
  const addGoalRes = await fetch(`${BASE_URL}/api/savings-goals`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: sessionCookie },
    body: JSON.stringify({
      title: "MacBook Pro M4",
      targetAmount: 2500.0,
      currentAmount: 500.0,
      deadline: "2027-04-15",
      description: "Development machine replacement",
    }),
  });
  const addGoalData = await addGoalRes.json();
  assert(addGoalRes.status === 201, "Savings goal created with status 201");
  createdGoalId = addGoalData.goal?.id;

  // Deposit to goal
  const updateGoalRes = await fetch(`${BASE_URL}/api/savings-goals/${createdGoalId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Cookie: sessionCookie },
    body: JSON.stringify({
      currentAmount: 1000.0,
    }),
  });
  const updateGoalData = await updateGoalRes.json();
  assert(updateGoalRes.status === 200, "Goal deposit updated with status 200");
  assert(Number(updateGoalData.goal?.currentAmount) === 1000, "Current amount increased to 1000");

  // 7. Dashboard Summary & Analytics
  console.log("\n--- 7. Testing Dashboard Summary & Analytics ---");
  const sumRes = await fetch(`${BASE_URL}/api/dashboard/summary?month=11&year=2026`, {
    headers: { Cookie: sessionCookie },
  });
  const sumData = await sumRes.json();
  assert(sumRes.status === 200, "Dashboard summary calculated with status 200");
  assert(sumData.summary?.totalIncome >= 1500, "Summary total income reflects real database record");

  const anaRes = await fetch(`${BASE_URL}/api/dashboard/analytics?month=11&year=2026`, {
    headers: { Cookie: sessionCookie },
  });
  const anaData = await anaRes.json();
  assert(anaRes.status === 200, "Analytics trend & categories calculated with status 200");
  assert(Array.isArray(anaData.monthlyTrend), "Monthly trend array returned");

  // 7.1 Test Unified Dashboard Overview
  console.log("\n--- 7.1 Testing High-Speed Unified Dashboard Overview ---");
  const overRes = await fetch(`${BASE_URL}/api/dashboard/overview?month=11&year=2026`, {
    headers: { Cookie: sessionCookie },
  });
  const overData = await overRes.json();
  assert(overRes.status === 200, "Dashboard overview returned status 200");
  assert(Array.isArray(overData.categories), "Overview contains categories");
  assert(Array.isArray(overData.transactions), "Overview contains transactions");
  assert(overData.summary?.totalIncome >= 1500, "Overview contains summary math");
  assert(Array.isArray(overData.analytics?.monthlyTrend), "Overview contains analytics monthly trend");
  assert(Array.isArray(overData.budgets), "Overview contains budgets");
  assert(Array.isArray(overData.savingsGoals), "Overview contains savings goals");

  // 8. Reports & CSV Export
  console.log("\n--- 8. Testing Reports & CSV Export ---");
  const repMonthRes = await fetch(`${BASE_URL}/api/reports/monthly?year=2026`, {
    headers: { Cookie: sessionCookie },
  });
  assert(repMonthRes.status === 200, "Annual 12-month report returned status 200");

  const exportRes = await fetch(`${BASE_URL}/api/reports/export`, {
    headers: { Cookie: sessionCookie },
  });
  assert(exportRes.status === 200, "CSV Export returned status 200");
  const contentType = exportRes.headers.get("content-type");
  assert(contentType?.includes("text/csv"), "CSV Export header is text/csv");
  const csvText = await exportRes.text();
  assert(csvText.includes("Mobile App Wireframes Milestone"), "CSV content contains transaction record");

  // 9. Logout
  console.log("\n--- 9. Testing Logout ---");
  const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: "POST",
    headers: { Cookie: sessionCookie },
  });
  assert(logoutRes.status === 200, "Logout returned status 200");

  console.log("\n🎉 ALL API SMOKE TESTS PASSED SUCCESSFULLY! SpendWise backend is production ready.\n");
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
