# 🎭 AutomationExercise – Playwright + Cucumber + TypeScript Framework

> **Full-stack BDD automation framework** for [automationexercise.com](https://automationexercise.com)
> covering UI tests, REST API tests, network interception, traces, videos, and HTML reports.

---

## 📖 Table of Contents

1. [What Is This Framework?](#1-what-is-this-framework)
2. [Tech Stack Explained](#2-tech-stack-explained)
3. [Prerequisites – What to Install First](#3-prerequisites--what-to-install-first)
4. [Project Setup – Step by Step](#4-project-setup--step-by-step)
5. [Project Structure Explained](#5-project-structure-explained)
6. [How BDD / Cucumber Works](#6-how-bdd--cucumber-works)
7. [How Page Object Model Works](#7-how-page-object-model-works)
8. [Running Tests](#8-running-tests)
9. [Tags – Running Specific Test Subsets](#9-tags--running-specific-test-subsets)
10. [Configuration & Environment Variables](#10-configuration--environment-variables)
11. [Test Reports](#11-test-reports)
12. [Playwright Tracing & Debugging](#12-playwright-tracing--debugging)
13. [What Each Test Covers](#13-what-each-test-covers)
14. [API Testing Deep Dive](#14-api-testing-deep-dive)
15. [Advanced Topics](#15-advanced-topics)
16. [Troubleshooting](#16-troubleshooting)
17. [CI/CD Integration](#17-cicd-integration)
18. [Glossary](#18-glossary)

---

## 1. What Is This Framework?

This framework **automatically tests** the website [automationexercise.com](https://automationexercise.com)
using real browser automation and HTTP API calls.

Think of it like a **robot that clicks, types, navigates, and checks things** – exactly like a
human tester would, but it runs in seconds and never makes mistakes.

### What does it test?

| Area | What gets tested |
|------|-----------------|
| 🖥️ UI (Browser) | Home page, login, register, products, cart, checkout, contact us |
| 🔌 API (HTTP) | All 14 REST endpoints with status codes, response bodies, field validation |
| 📸 Screenshots | Captured automatically on every test failure |
| 🎬 Video | Recorded for every test run (kept on failure) |
| 🔍 Traces | Full Playwright trace files for step-by-step replay |
| 🌐 Network | Request/response interception and mocking |

---

## 2. Tech Stack Explained

> **New to programming?** Read this section carefully. It explains *why* each tool is used.

### 🎭 Playwright
Playwright is a **browser automation library** made by Microsoft. It controls real browsers
(Chrome, Firefox, Safari) programmatically. You tell it "click this button", "type this text",
"check this text is visible" – and it does it.

**Why Playwright?**
- Works with Chromium, Firefox, and WebKit (Safari engine)
- Built-in support for API testing (no need for a separate tool like Axios)
- Auto-waits for elements to appear (no `sleep()` needed)
- Built-in screenshot, video, and trace recording
- TypeScript support out of the box

### 🥒 Cucumber (BDD)
Cucumber allows you to write tests in **plain English** using a format called Gherkin.
Instead of writing raw code, you write:

```gherkin
Scenario: User can login
  Given I am on the login page
  When I login with email "user@test.com" and password "pass123"
  Then I should be logged in successfully
```

Behind each English step is a TypeScript function that does the actual work.
This makes tests **readable by non-technical stakeholders** (managers, QA leads, product owners).

**BDD = Behaviour Driven Development** – you describe *behaviour* first, then automate it.

### 📘 TypeScript
TypeScript is **JavaScript with types**. Instead of writing:
```javascript
function greet(name) { return "Hello " + name; }
```
You write:
```typescript
function greet(name: string): string { return `Hello ${name}`; }
```
Types catch bugs *before* you run the code. TypeScript compiles down to JavaScript to run.

### 🗂️ Page Object Model (POM)
A design pattern where **each web page is represented as a class** containing:
- Locators (how to find buttons, inputs, text on the page)
- Methods (actions like `loginWith(email, password)`)

This keeps your tests clean and DRY (Don't Repeat Yourself).

---

## 3. Prerequisites – What to Install First

### Step 1: Install Node.js

Node.js is the JavaScript runtime that runs all the code.

1. Go to [https://nodejs.org](https://nodejs.org)
2. Download the **LTS (Long Term Support)** version
3. Run the installer (just click Next → Next → Install)
4. Verify installation by opening a terminal/command prompt and running:

```bash
node --version
# Should print something like: v20.11.0

npm --version
# Should print something like: 10.2.4
```

> **What is npm?** npm (Node Package Manager) comes with Node.js. It lets you install
> JavaScript libraries (like Playwright and Cucumber) with a single command.

### Step 2: Install Git (Optional but recommended)

Git lets you track changes and collaborate. Download from [https://git-scm.com](https://git-scm.com).

### Step 3: Install VS Code (Recommended Editor)

Download from [https://code.visualstudio.com](https://code.visualstudio.com).

**Recommended VS Code extensions:**
- **Cucumber (Gherkin) Full Support** – syntax highlighting for `.feature` files
- **Playwright Test for VS Code** – run tests from the editor
- **ESLint** – code quality

---

## 4. Project Setup – Step by Step

### Step 1: Clone or download the project

```bash
# If using Git:
git clone <your-repo-url>
cd automationexercise-playwright-cucumber

# OR just navigate to the folder you downloaded:
cd automationexercise-playwright-cucumber
```

### Step 2: Install all Node.js dependencies

```bash
npm install
```

> This reads `package.json` and downloads everything listed in `dependencies` and
> `devDependencies` into a `node_modules/` folder. This may take 1-2 minutes.

### Step 3: Install Playwright browsers

```bash
npx playwright install
```

> This downloads the actual browser binaries (Chromium, Firefox, WebKit).
> Playwright needs its *own* browser versions – they're separate from your regular Chrome.

### Step 4: (Optional) Install system dependencies

On Linux/Ubuntu:
```bash
npx playwright install-deps
```

On Windows/Mac, this step is usually not needed.

### Step 5: Set up your test user

The tests need a **real registered account** on automationexercise.com.

1. Go to [https://automationexercise.com/login](https://automationexercise.com/login)
2. Register a new account with:
   - Email: `testuser_auto@example.com`
   - Password: `Test@1234`
   - Fill in all the address fields (needed for checkout tests)
3. Open the `.env` file and update if you used different credentials:

```env
TEST_EMAIL=your_email@example.com
TEST_PASSWORD=your_password
```

### Step 6: Verify everything is set up

```bash
# Run a quick smoke test
npm run test:smoke
```

If you see green ✓ checkmarks, everything is working!

---

## 5. Project Structure Explained

```
automationexercise-playwright-cucumber/
│
├── 📁 config/
│   └── config.ts              ← Central configuration (URLs, browser, timeouts)
│
├── 📁 features/               ← Cucumber .feature files (written in Gherkin/English)
│   ├── 📁 ui/
│   │   ├── authentication.feature    ← Login, register, logout tests
│   │   ├── products.feature          ← Product listing, search, detail, review
│   │   ├── cart.feature              ← Add to cart, remove, cart details
│   │   ├── checkout.feature          ← Order placement, payment
│   │   └── homepage_contact.feature  ← Home, contact form, subscription, scroll
│   └── 📁 api/
│       └── api_endpoints.feature     ← All 14 REST API endpoint tests
│
├── 📁 step-definitions/       ← TypeScript code behind each Gherkin step
│   ├── 📁 ui/
│   │   ├── auth.steps.ts
│   │   ├── products.steps.ts
│   │   ├── cart.steps.ts
│   │   ├── checkout.steps.ts
│   │   └── home_contact.steps.ts
│   └── 📁 api/
│       └── api.steps.ts
│
├── 📁 src/
│   ├── 📁 pages/              ← Page Object Model classes
│   │   ├── BasePage.ts        ← Parent class with common Playwright actions
│   │   ├── HomePage.ts
│   │   ├── LoginPage.ts
│   │   ├── RegisterPage.ts
│   │   ├── ProductsPage.ts
│   │   ├── CartCheckoutPage.ts
│   │   └── ContactUsPage.ts
│   ├── 📁 support/
│   │   ├── world.ts           ← Cucumber World: shared state for each scenario
│   │   └── apiClient.ts       ← HTTP API wrapper for all 14 API endpoints
│   └── 📁 hooks/
│       └── hooks.ts           ← Before/After hooks (setup, teardown, screenshots)
│
├── 📁 fixtures/
│   └── testData.ts            ← Centralised test data (emails, passwords, card info)
│
├── 📁 reports/                ← Generated after running tests (auto-created)
│   ├── cucumber-report.html   ← Human-readable HTML report
│   ├── cucumber-report.json   ← Machine-readable JSON for CI integration
│   ├── 📁 screenshots/        ← Failure screenshots
│   ├── 📁 videos/             ← Test videos
│   └── 📁 traces/             ← Playwright trace files
│
├── .env                       ← Environment variables (DO NOT commit to Git)
├── cucumber.json              ← Cucumber runner configuration
├── tsconfig.json              ← TypeScript compiler options
└── package.json               ← Project metadata and npm scripts
```

### Key concept: How a test flows

```
.feature file (English)
      ↓
step-definition file (TypeScript)
      ↓
Page Object (TypeScript class)
      ↓
Playwright (controls browser / makes HTTP call)
      ↓
automationexercise.com (the actual website)
```

---

## 6. How BDD / Cucumber Works

### Gherkin Syntax

Every `.feature` file follows this structure:

```gherkin
Feature: A description of the feature being tested

  Background:            ← Steps that run before EVERY scenario in this feature
    Given I am logged in

  @smoke @ui             ← Tags for filtering which tests to run
  Scenario: A specific test case
    Given  [initial state / precondition]
    When   [the action taken]
    Then   [the expected outcome]
    And    [additional action or assertion]
    But    [exception or negative assertion]
```

### Scenario Outline (Data-Driven Testing)

Run the same test with multiple data sets:

```gherkin
Scenario Outline: Browse products by category
  Given I am on the home page
  When I click on the "<category>" category
  Then I should see products

  Examples:
    | category |
    | Women    |
    | Men      |
    | Kids     |
```

This runs 3 times, once for each row in the Examples table.

### How steps connect to code

In `features/ui/authentication.feature`:
```gherkin
When I login with email "user@test.com" and password "pass"
```

In `step-definitions/ui/auth.steps.ts`:
```typescript
When('I login with email {string} and password {string}', 
  async function(this: CustomWorld, email: string, password: string) {
    const loginPage = new LoginPage(this.page);
    await loginPage.loginWith(email, password);
  }
);
```

The `{string}` in the step pattern captures text in quotes. Cucumber automatically
maps the English sentence to the TypeScript function.

---

## 7. How Page Object Model Works

### The Problem Without POM

Without POM, every test step would directly use locators:
```typescript
// BAD – duplicated, fragile
await page.locator('input[data-qa="login-email"]').fill(email);
await page.locator('input[data-qa="login-password"]').fill(password);
await page.locator('button[data-qa="login-button"]').click();
```

If the `data-qa` attribute changes, you'd need to update every test.

### The Solution: POM

`LoginPage.ts` defines everything once:
```typescript
export class LoginPage extends BasePage {
  readonly loginEmail = this.page.locator('input[data-qa="login-email"]');
  readonly loginPassword = this.page.locator('input[data-qa="login-password"]');
  readonly loginButton = this.page.locator('button[data-qa="login-button"]');

  async loginWith(email: string, password: string) {
    await this.fillField(this.loginEmail, email);
    await this.fillField(this.loginPassword, password);
    await this.clickElement(this.loginButton);
  }
}
```

Now step definitions just do:
```typescript
const loginPage = new LoginPage(this.page);
await loginPage.loginWith(email, password);
```

### BasePage

`BasePage.ts` is the parent class. All page classes extend it. It provides:
- `navigate(path)` – go to a URL
- `clickElement(locator)` – wait and click
- `fillField(locator, value)` – clear and type
- `assertVisible(locator)` – assert element is visible
- `assertContainsText(locator, text)` – assert text content
- `mockRoute(url, body)` – intercept and mock network requests
- And many more helpers

---

## 8. Running Tests

### Run all tests

```bash
npm test
```

### Run only UI tests

```bash
npm run test:ui
```

### Run only API tests

```bash
npm run test:api
```

### Run only smoke tests (fast, critical path)

```bash
npm run test:smoke
```

### Run regression tests

```bash
npm run test:regression
```

### Run tests in headed (visible) browser

```bash
npm run test:headed
# OR
HEADLESS=false npx cucumber-js
```

> **Headed mode** means you can *see* the browser window open and the test executing.
> Great for debugging!

### Run a specific feature file

```bash
npx cucumber-js features/ui/authentication.feature
```

### Run a specific scenario by name

```bash
npx cucumber-js --name "Successful login with valid credentials"
```

### Run with a specific browser

```bash
BROWSER=firefox npm test
BROWSER=webkit npm test
BROWSER=chromium npm test
```

### Run tests sequentially (no parallel execution)

```bash
npx cucumber-js --parallel 1
```

---

## 9. Tags – Running Specific Test Subsets

Tags in `.feature` files let you run targeted subsets of tests.

### Available tags in this framework

| Tag | What it runs |
|-----|-------------|
| `@smoke` | Critical path tests – fast, core journeys |
| `@regression` | Full regression suite |
| `@ui` | All browser/UI tests |
| `@api` | All API tests |
| `@auth` | Authentication tests only |
| `@products` | Product-related tests only |
| `@cart` | Cart tests only |
| `@checkout` | Checkout/payment tests only |
| `@home` | Home page tests |
| `@contact` | Contact Us tests |

### Using tags on command line

```bash
# Run only smoke tests
npx cucumber-js --tags "@smoke"

# Run smoke UI tests (both tags must match)
npx cucumber-js --tags "@smoke and @ui"

# Run smoke OR api tests
npx cucumber-js --tags "@smoke or @api"

# Run everything EXCEPT slow regression tests
npx cucumber-js --tags "not @regression"
```

---

## 10. Configuration & Environment Variables

The `.env` file controls the framework's behaviour without changing code.

```env
# ── Browser ──────────────────────────────────────────────────────
BROWSER=chromium          # chromium | firefox | webkit
HEADLESS=true             # true = no visible browser, false = see the browser
SLOW_MO=0                 # Milliseconds to slow down each action (good for demos)
TIMEOUT=30000             # Max ms to wait for an element before failing

# ── URLs ─────────────────────────────────────────────────────────
BASE_URL=https://automationexercise.com
API_BASE_URL=https://automationexercise.com/api

# ── Test User ─────────────────────────────────────────────────────
TEST_EMAIL=testuser_auto@example.com
TEST_PASSWORD=Test@1234

# ── Reporting ─────────────────────────────────────────────────────
SCREENSHOT_ON_FAILURE=true
VIDEO_ON_FAILURE=true
```

### Override on the fly

```bash
HEADLESS=false SLOW_MO=500 npm test
# Runs with visible browser, 500ms pause between each action
```

---

## 11. Test Reports

### HTML Report (Built-in)

After running tests, open:
```
reports/cucumber-report.html
```
Double-click to open in your browser. You'll see:
- ✅ Passed scenarios
- ❌ Failed scenarios with error messages
- 📸 Embedded screenshots for failures
- Duration of each step

### JSON Report

`reports/cucumber-report.json` contains the same data in machine-readable format.
Useful for integrating with CI dashboards.

### Understanding the HTML Report

```
Feature: User Authentication
  ✅ Successful login with valid credentials        (1.23s)
  ❌ Login fails with invalid credentials           (0.85s)
     └─ Error: Expected "Your email or password is incorrect!" to be visible
        [Screenshot attached]
```

Each step shows its status:
- ✅ Passed
- ❌ Failed (with error + screenshot)
- ⏩ Skipped (scenario stopped after a failure)
- ⚠️ Pending (step definition missing)

---

## 12. Playwright Tracing & Debugging

### Trace Files

Every scenario generates a trace file saved to:
```
reports/traces/<ScenarioName>.zip
```

### View a trace

```bash
npx playwright show-trace reports/traces/Successful_login_with_valid_credentials.zip
```

This opens the **Playwright Trace Viewer** in your browser, where you can:
- Step through every action in the test
- See DOM snapshots before and after each click
- See network requests/responses
- See console logs

### Video Files

Videos are saved to `reports/videos/`. Open any `.webm` file in a video player.

### Debug Mode

Run a single test in debug mode with a step-through debugger:

```bash
PWDEBUG=1 npx cucumber-js --name "Successful login with valid credentials"
```

This pauses execution and opens the Playwright Inspector where you can:
- Step through actions one at a time
- Inspect elements
- Try selectors

### Slow Motion Mode

Slow down execution to see what's happening:
```bash
SLOW_MO=1000 HEADLESS=false npm test
# Each action has a 1-second pause
```

### Headed Mode + DevTools

```bash
PWDEBUG=console HEADLESS=false npx cucumber-js
```

---

## 13. What Each Test Covers

### 🔐 Authentication (`features/ui/authentication.feature`)

| Scenario | Tags |
|----------|------|
| Successful login | @smoke |
| Login with invalid credentials | @regression |
| Login form field validation | @regression |
| New user registration | @smoke |
| Register with existing email | @regression |
| Logout | @smoke |
| Delete account | @regression |

### 🛍️ Products (`features/ui/products.feature`)

| Scenario | Tags |
|----------|------|
| Navigate to products page | @smoke |
| View product detail | @smoke |
| Add with custom quantity from detail | @regression |
| Search for existing product | @smoke |
| Search for non-existing product | @regression |
| Browse by category (4 categories) | @regression |
| Browse by brand (3 brands) | @regression |
| Submit product review | @regression |

### 🛒 Cart (`features/ui/cart.feature`)

| Scenario | Tags |
|----------|------|
| Add product from home page | @smoke |
| Add multiple products | @smoke |
| Cart persists after navigation | @regression |
| Remove product from cart | @regression |
| Verify cart product details | @regression |
| Proceed to checkout | @smoke |

### 💳 Checkout (`features/ui/checkout.feature`)

| Scenario | Tags |
|----------|------|
| Complete full order placement | @smoke |
| Download invoice after order | @regression |
| Verify delivery address | @regression |

### 🏠 Home & Contact (`features/ui/homepage_contact.feature`)

| Scenario | Tags |
|----------|------|
| Home page loads successfully | @smoke |
| Newsletter subscription | @regression |
| Scroll to top functionality | @regression |
| Navigation links visible | @regression |
| Submit contact form | @smoke |
| Upload file via contact form | @regression |
| Return home from contact page | @regression |
| Test cases page accessible | @smoke |

### 🔌 API Tests (`features/api/api_endpoints.feature`)

| API Endpoint | Method | Scenarios |
|-------------|--------|-----------|
| `/productsList` | GET | Returns 200 + product array |
| `/productsList` | POST | Returns 405 not supported |
| `/brandsList` | GET | Returns 200 + brand array |
| `/brandsList` | PUT | Returns 405 not supported |
| `/searchProduct` | POST | Valid search returns results |
| `/searchProduct` | POST | Missing param returns 400 |
| `/verifyLogin` | POST | Valid credentials returns 200 |
| `/verifyLogin` | POST | Invalid credentials returns 404 |
| `/verifyLogin` | POST | Missing password returns 400 |
| `/verifyLogin` | DELETE | Returns 405 |
| `/createAccount` | POST | Creates new user, returns 201 |
| `/createAccount` | POST | Existing email returns 400 |
| `/updateAccount` | PUT | Updates user, returns 200 |
| `/getUserDetailByEmail` | GET | Returns user object |
| `/getUserDetailByEmail` | GET | Non-existent email returns 404 |
| `/deleteAccount` | DELETE | Deletes account, returns 200 |

---

## 14. API Testing Deep Dive

### How API tests work differently

UI tests drive a real browser. API tests make direct HTTP calls:

```typescript
// What an API test does under the hood:
const response = await fetch('https://automationexercise.com/api/productsList');
const body = await response.json();
console.log(body.responseCode); // 200
console.log(body.products);     // [ {...}, {...}, ... ]
```

Playwright's `APIRequestContext` handles this for you.

### ApiClient class

`src/support/apiClient.ts` maps every API endpoint to a named method:

```typescript
const client = new ApiClient(this.apiContext);

// GET all products
const response = await client.getAllProducts();
const body = await client.parseJson(response);
console.log(body.products.length); // e.g. 34

// POST create account
const createResp = await client.createAccount({
  name: 'My User',
  email: 'user@test.com',
  password: 'pass123',
  // ... more fields
});
```

### Response structure

The API returns JSON like:
```json
{
  "responseCode": 200,
  "products": [
    {
      "id": 1,
      "name": "Blue Top",
      "price": "Rs. 500",
      "brand": "Polo",
      "category": { "usertype": { "usertype": "Women" }, "category": "Tops" }
    }
  ]
}
```

Note: The HTTP status is **always 200** – the actual outcome code is inside `responseCode`.
This is a quirk of this particular API.

---

## 15. Advanced Topics

### Network Interception / Mocking

You can intercept network requests and return fake data:

```typescript
// In a step definition or page object:
await this.page.route('**/api/productsList', route => {
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ responseCode: 200, products: [] }),
  });
});
```

This is useful for:
- Testing edge cases (empty product list, server errors)
- Faster tests that don't need real data
- Testing your UI's error handling

### Capturing Network Responses

```typescript
// Capture what the real server returns for a specific URL
const responsePromise = this.page.waitForResponse('**/api/productsList');
await this.page.goto('/products');
const response = await responsePromise;
const body = await response.json();
```

### Parallel Execution

In `cucumber.json`, the `parallel` setting controls how many scenarios run simultaneously:

```json
{
  "default": {
    "parallel": 2
  }
}
```

Increase to `4` or `8` for faster runs on powerful machines. Note: each parallel worker
gets its own `CustomWorld` instance with its own browser.

### Retries (Flaky Test Handling)

Add retry logic for flaky tests in `cucumber.json`:

```json
{
  "default": {
    "retry": 2
  }
}
```

Failed scenarios will retry up to 2 times before being marked as failed.

### Custom Fixtures / Test Data

Add more test data in `fixtures/testData.ts`:

```typescript
export const products = {
  searchTermValid: 'Top',
  // Add your own data here:
  specificProductId: 5,
};
```

Then import in any step definition:

```typescript
import { products } from '../../fixtures/testData';
```

### TypeScript Path Aliases

Instead of long relative paths like `../../src/pages/LoginPage`, you can use:

```typescript
import { LoginPage } from '@pages/LoginPage';
```

This is configured in `tsconfig.json` under `paths`.

### Adding a New Test (End-to-End Example)

Say you want to test the **Wishlist** feature. Here's the full process:

**Step 1: Write the feature file**

Create `features/ui/wishlist.feature`:
```gherkin
@ui @wishlist
Feature: Wishlist

  @smoke
  Scenario: Add product to wishlist
    Given I am on the products page
    When I click view product for the first product
    And I click the "Add to Wishlist" button
    Then the product should appear in my wishlist
```

**Step 2: Create a page object (if needed)**

Create `src/pages/WishlistPage.ts`:
```typescript
import { Page, Locator } from 'playwright';
import { BasePage } from './BasePage';

export class WishlistPage extends BasePage {
  readonly wishlistItems: Locator;

  constructor(page: Page) {
    super(page);
    this.wishlistItems = page.locator('.wishlist-item');
  }
}
```

**Step 3: Write step definitions**

Create `step-definitions/ui/wishlist.steps.ts`:
```typescript
import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../src/support/world';
import { WishlistPage } from '../../src/pages/WishlistPage';

When('I click the {string} button', async function(this: CustomWorld, btnText: string) {
  await this.page.locator(`button:has-text("${btnText}")`).click();
});

Then('the product should appear in my wishlist', async function(this: CustomWorld) {
  const wishlist = new WishlistPage(this.page);
  const count = await wishlist.wishlistItems.count();
  expect(count).toBeGreaterThan(0);
});
```

**Step 4: Run it**
```bash
npx cucumber-js features/ui/wishlist.feature
```

---

## 16. Troubleshooting

### ❌ "Cannot find module" errors

```bash
# Make sure all dependencies are installed
npm install

# Make sure TypeScript is compiling
npx tsc --noEmit
```

### ❌ "Browser not found" errors

```bash
npx playwright install
```

### ❌ Tests fail with "Timeout exceeded"

The website may be slow. Increase the timeout in `.env`:
```env
TIMEOUT=60000
```

Or for a specific wait in a step:
```typescript
await element.waitFor({ state: 'visible', timeout: 60000 });
```

### ❌ "Element not found" errors

Run in headed mode to see what's happening:
```bash
HEADLESS=false npm test
```

Then use the Playwright Inspector to find the correct selector:
```bash
npx playwright codegen https://automationexercise.com
```

This opens a browser where you click elements and it generates the Playwright selector code.

### ❌ API tests return unexpected responseCode

The website's test data may have changed. Check the actual response:
```typescript
console.log(JSON.stringify(this.apiResponseBody, null, 2));
```
Add `--verbose` to cucumber-js for more output.

### ❌ Login tests fail (account doesn't exist)

Register the test account manually:
1. Go to https://automationexercise.com/login
2. Register with the email/password in your `.env` file
3. Fill in ALL address fields (needed for checkout tests)

### ❌ "Step definition not found"

Cucumber can't find the TypeScript function for a Gherkin step. Make sure:
1. The step definition file is under `step-definitions/`
2. The regex/string pattern exactly matches the Gherkin step
3. The file is included in `cucumber.json` under `require`

---

## 17. CI/CD Integration

### GitHub Actions

Create `.github/workflows/tests.yml`:

```yaml
name: Automation Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 6 * * *'   # Run daily at 6 AM UTC

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Run smoke tests
        run: npm run test:smoke
        env:
          HEADLESS: true
          TEST_EMAIL: ${{ secrets.TEST_EMAIL }}
          TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}

      - name: Upload test reports
        uses: actions/upload-artifact@v4
        if: always()  # Upload even on failure
        with:
          name: test-reports
          path: reports/
          retention-days: 30
```

Add your secrets in GitHub: `Settings → Secrets → Actions`:
- `TEST_EMAIL`
- `TEST_PASSWORD`

### GitLab CI

```yaml
# .gitlab-ci.yml
stages:
  - test

automation-tests:
  stage: test
  image: mcr.microsoft.com/playwright:v1.44.0-jammy
  script:
    - npm ci
    - npm run test:smoke
  artifacts:
    when: always
    paths:
      - reports/
    expire_in: 1 week
  variables:
    HEADLESS: "true"
```

---

## 18. Glossary

| Term | Definition |
|------|-----------|
| **BDD** | Behaviour Driven Development – writing tests in plain English before writing code |
| **Gherkin** | The plain-English language used to write Cucumber `.feature` files |
| **Scenario** | A single test case in a `.feature` file |
| **Feature** | A group of related Scenarios |
| **Step Definition** | TypeScript function that implements a Gherkin step |
| **Hooks** | `Before`/`After` functions that run around each scenario (setup/teardown) |
| **Page Object** | A TypeScript class representing a web page |
| **Locator** | A Playwright object that describes how to find an element on the page |
| **Selector** | The CSS/XPath/text string used to identify an element (e.g. `button:has-text("Login")`) |
| **Headless** | Browser runs without a visible window (faster, used in CI) |
| **Headed** | Browser runs with a visible window (for debugging) |
| **Trace** | A Playwright recording of every action, DOM state, and network call in a test |
| **APIRequestContext** | Playwright object for making HTTP requests (GET, POST, PUT, DELETE) |
| **CustomWorld** | Our Cucumber World class that holds the browser, page, and API context |
| **Tags** | Labels like `@smoke`, `@api` that let you run subsets of tests |
| **POM** | Page Object Model – design pattern for organising page-related code |
| **npm** | Node Package Manager – installs JavaScript libraries |
| **TypeScript** | JavaScript with type annotations – catches bugs before runtime |
| **responseCode** | The automationexercise.com API's internal status code in the JSON body |
| **Parallel execution** | Running multiple test scenarios at the same time to speed up the suite |
| **Fixture** | Pre-defined test data (usernames, passwords, card numbers) |

---

## 📌 Quick Reference Card

```bash
# Install everything (run once)
npm install && npx playwright install

# Run all tests
npm test

# Run smoke tests only (fastest)
npm run test:smoke

# Run with visible browser
npm run test:headed

# Run API tests only
npm run test:api

# Run UI tests only
npm run test:ui

# Debug a specific test
PWDEBUG=1 npx cucumber-js --name "Scenario Name Here"

# Generate selector for an element
npx playwright codegen https://automationexercise.com

# View a trace file
npx playwright show-trace reports/traces/<filename>.zip

# Check TypeScript errors
npx tsc --noEmit
```

---

*Built with ❤️ using Playwright + Cucumber + TypeScript*
*Website under test: [automationexercise.com](https://automationexercise.com)*

---

## 19. New Test Types – Quick Reference

### ♿ Accessibility Testing (axe-core / WCAG 2.1)

Runs automated WCAG 2.1 A and AA audits using axe-core on every key page.

```bash
# Run accessibility tests
npm run test:a11y

# Or with the profile
npx cucumber-js --profile a11y
```

**What it checks:** Missing alt text, insufficient colour contrast, missing form labels, keyboard trapping, incorrect ARIA roles, missing landmark regions, and 50+ other WCAG rules.

**Impact levels axe-core reports:**
- `critical` – must fix (fails the test by default)
- `serious` – should fix (logged as a warning, not a hard fail – edit `accessibility.steps.ts` to make it fail)
- `moderate` / `minor` – reported but not flagged

---

### 🖼️ Visual Regression Testing

Catches unintended UI changes by comparing screenshots to saved baselines.

```bash
# FIRST RUN – creates baselines (always passes)
npm run test:visual

# SUBSEQUENT RUNS – compares to baselines
npm run test:visual

# Reset a baseline (forces re-capture on next run)
rm visual-baselines/home-page.png
```

Baselines are saved in `visual-baselines/`. **Commit this folder to Git** so your whole team shares the same reference. Diff images go to `reports/visual-diffs/`.

---

### ⚡ Performance Testing (Web Vitals)

Measures real browser performance timings using `window.performance.timing`.

```bash
npm run test:performance
```

**Metrics collected:**
| Metric | Description | Default threshold |
|--------|-------------|------------------|
| TTFB | Time to First Byte | < 3000ms |
| DOM Content Loaded | HTML parsed + deferred JS run | < 5000ms |
| Full Page Load | All resources loaded | < 8000ms |
| Network request count | All HTTP requests | < 100 |
| API response time | Per endpoint | < 5000ms |

Adjust thresholds in the `.feature` file.

---

### 🌐 Network Interception & Mocking

Tests edge cases that the live API cannot produce on demand.

```bash
npm run test:network
```

**Scenarios covered:**
- Mock the products API to return an empty list → verify UI doesn't crash
- Mock the API to return HTTP 500 → verify graceful degradation
- Simulate slow network (4s delay) → verify timeout handling
- Block all image requests → verify text content still renders
- Capture real API responses and assert on them
- Monitor outgoing requests to verify search calls the right endpoint

---

### 📱 Mobile & Responsive Testing

Emulates real device hardware (viewport, touch, user-agent) using Playwright's built-in device registry.

```bash
npm run test:mobile
```

**Devices tested:** iPhone 12, Pixel 5, iPad

**What is checked:**
- No horizontal scroll overflow on mobile
- Navigation is accessible (hamburger or nav list)
- Forms are usable (fields visible and within viewport)
- Core journeys (add to cart, login) work with touch events

---

### 📊 All reports in one place

After any test run:

```
reports/
├── cucumber-report.html      ← Main report (open in browser)
├── html-report/index.html    ← Rich multi-cucumber report (npm run report:generate)
├── a11y-report.json
├── visual-report.json
├── performance-report.json
├── mobile-report.json
├── network-report.json
├── screenshots/              ← Failure screenshots (auto-attached to report)
├── videos/                   ← Test videos
└── traces/                   ← Playwright traces (open with: npx playwright show-trace <file>)
```

---

## 20. Complete npm scripts reference

```bash
npm test                    # All tests (parallel)
npm run test:smoke          # @smoke tagged tests only
npm run test:regression     # @regression tagged tests only
npm run test:ui             # All UI tests
npm run test:api            # All API tests
npm run test:a11y           # Accessibility audit (WCAG 2.1)
npm run test:visual         # Visual regression (screenshot diff)
npm run test:performance    # Web Vitals + API SLA
npm run test:mobile         # Mobile/responsive (device emulation)
npm run test:network        # Network mocking & interception
npm run test:headed         # Visible browser (all platforms, uses cross-env)
npm run test:report         # Run all tests then generate HTML report
npm run report:generate     # Generate HTML report from existing JSON
npm run report:allure       # Open Allure report server
npm run report:allure:open  # Open previously generated Allure report
npm run lint                # Check TypeScript code quality
npm run lint:fix            # Auto-fix lint issues
npm run type-check          # TypeScript type checking (no emit)
npm run clean               # Delete reports/, allure-results/, dist/
```
