import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../src/support/world';
import { ProductsPage } from '../../src/pages/ProductsPage';

// ─────────────────────────────────────────────────────────────────────────────
//  Network Interception Step Definitions
//
//  Playwright lets you intercept, modify, abort, or stub any HTTP request
//  the browser makes – including XHR/fetch calls and static assets.
//
//  Methods used:
//    page.route(pattern, handler)   – intercept matching requests
//    page.unroute(pattern)          – remove an intercept
//    page.waitForResponse(pattern)  – capture a real response
//    route.fulfill({...})           – return a fake response
//    route.abort()                  – simulate network failure
//    route.continue()               – pass through unchanged
// ─────────────────────────────────────────────────────────────────────────────

const PRODUCTS_API_PATTERN = '**/api/productsList**';
const SEARCH_API_PATTERN   = '**/api/searchProduct**';

// ── Mock steps ─────────────────────────────────────────────────────────────

When('I mock the products API to return an empty list', async function (this: CustomWorld) {
  await this.page.route(PRODUCTS_API_PATTERN, route => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ responseCode: 200, products: [] }),
    });
  });
  this.testData.mockedRoutes = [...(this.testData.mockedRoutes ?? []), PRODUCTS_API_PATTERN];
  console.log('🔌  Mocked: products API → empty list');
});

When('I mock the products API to return a 500 server error', async function (this: CustomWorld) {
  await this.page.route(PRODUCTS_API_PATTERN, route => {
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ responseCode: 500, message: 'Internal Server Error (mocked)' }),
    });
  });
  console.log('🔌  Mocked: products API → 500 error');
});

When('I simulate a slow network response for the products API', async function (
  this: CustomWorld
) {
  await this.page.route(PRODUCTS_API_PATTERN, async route => {
    // Delay the response by 4 seconds to simulate a slow network
    await new Promise(resolve => setTimeout(resolve, 4000));
    await route.continue();
  });
  console.log('🔌  Mocked: products API → 4s delay');
});

When('I block all image requests', async function (this: CustomWorld) {
  await this.page.route('**/*.{png,jpg,jpeg,gif,webp,svg}', route => route.abort());
  console.log('🔌  Blocked: all image requests');
});

// ── Capture / monitor steps ────────────────────────────────────────────────

When('I intercept the products API response', async function (this: CustomWorld) {
  // Register a response listener BEFORE the navigation that triggers the request
  this.testData.capturedResponsePromise = this.page.waitForResponse(
    response => response.url().includes('/api/productsList') && response.status() === 200
  );
  console.log('👂  Listening for products API response...');
});

When('I monitor outgoing network requests', async function (this: CustomWorld) {
  this.testData.capturedRequests = [];
  this.page.on('request', req => {
    (this.testData.capturedRequests as string[]).push(req.url());
  });
  console.log('👂  Monitoring all outgoing requests');
});

When('I navigate to the products page with extended timeout', async function (
  this: CustomWorld
) {
  await this.page.goto('/products', {
    waitUntil: 'domcontentloaded',
    timeout: 15000,
  });
});

// ── Assertions ─────────────────────────────────────────────────────────────

Then('the products page should not crash', async function (this: CustomWorld) {
  // The page must not show a JS error or blank white screen
  const title = await this.page.title();
  expect(title.length, 'Page title is empty – page may have crashed').toBeGreaterThan(0);

  // Check there is no unhandled JS error message on the page
  const errorText = await this.page.locator('body').textContent();
  expect(errorText).not.toContain('Uncaught TypeError');
  expect(errorText).not.toContain('500 Internal Server Error');
});

Then('the captured API response should contain products', async function (
  this: CustomWorld
) {
  // Wait for the response that was registered in the intercept step
  const responsePromise = this.testData.capturedResponsePromise as Promise<any>;
  expect(responsePromise, 'No response promise – run the intercept step first').toBeTruthy();

  const response = await responsePromise;
  const body     = await response.json();

  expect(body).toHaveProperty('products');
  expect(Array.isArray(body.products)).toBeTruthy();
  expect(body.products.length).toBeGreaterThan(0);
  console.log(`✅  Captured API response: ${body.products.length} products`);
});

Then('a network request to the search API should have been made', async function (
  this: CustomWorld
) {
  const requests = (this.testData.capturedRequests as string[]) ?? [];
  const searchReq = requests.find(url => url.includes('/api/searchProduct'));
  expect(searchReq,
    `No request to /api/searchProduct found. All requests:\n${requests.join('\n')}`
  ).toBeTruthy();
  console.log(`✅  Search API was called: ${searchReq}`);
});

Then('product names should still be visible without images', async function (
  this: CustomWorld
) {
  const products = new ProductsPage(this.page);
  // Image requests were blocked but product name text should still render
  const count = await products.productCards.count();
  expect(count).toBeGreaterThan(0);
  console.log(`✅  ${count} product cards visible even with images blocked`);
});

Then('the page should eventually load or show an appropriate message', async function (
  this: CustomWorld
) {
  // With a slow mocked API, the page either loads eventually or shows an error state
  const title = await this.page.title();
  expect(title.length).toBeGreaterThan(0);
  // Clean up the slow-network mock so it doesn't affect subsequent tests
  await this.page.unrouteAll();
});
