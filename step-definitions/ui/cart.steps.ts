import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../src/support/world';
import { HomePage } from '../../src/pages/HomePage';
import { CartPage } from '../../src/pages/CartCheckoutPage';
import { ProductsPage } from '../../src/pages/ProductsPage';

// ─────────────────────────────────────────────────────────────────────────────
//  Cart Step Definitions
// ─────────────────────────────────────────────────────────────────────────────

When('I add the first product to the cart', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.addProductToCartByIndex(0);
});

When('I add the first product to the cart from the home page', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.goto();
  await home.addProductToCartByIndex(0);
});

When('I add the product at index {int} to the cart', async function (
  this: CustomWorld, index: number
) {
  const home = new HomePage(this.page);
  await home.addProductToCartByIndex(index);
});

When('I click {string}', async function (this: CustomWorld, btnText: string) {
  const btn = this.page.locator(`button:has-text("${btnText}")`);
  await btn.click();
});

When('I continue shopping', async function (this: CustomWorld) {
  const btn = this.page.locator('button:has-text("Continue Shopping")');
  await btn.click();
  // Wait for the modal to be hidden rather than using a fixed delay
  await this.page.locator('#cartModal').waitFor({ state: 'hidden' }).catch(() => {});
});

When('I view the cart', async function (this: CustomWorld) {
  await this.page.goto('/view_cart');
  await this.page.waitForLoadState('domcontentloaded');
});

When('I view the cart from the modal', async function (this: CustomWorld) {
  const viewCartBtn = this.page.locator('a:has-text("View Cart")').first();
  await viewCartBtn.click();
  await this.page.waitForURL(/.*view_cart.*/);
});

When('I navigate to the products page', async function (this: CustomWorld) {
  await this.page.goto('/products');
  await this.page.waitForLoadState('domcontentloaded');
});

When('I navigate to the cart page', async function (this: CustomWorld) {
  await this.page.goto('/view_cart');
  await this.page.waitForLoadState('domcontentloaded');
});

When('I remove the first cart item', async function (this: CustomWorld) {
  const cart = new CartPage(this.page);
  await cart.removeItemByIndex(0);
});

When('I click proceed to checkout', async function (this: CustomWorld) {
  const cart = new CartPage(this.page);
  await cart.proceedToCheckout();
  // Wait for either the modal or a page navigation – whichever comes first
  await Promise.race([
    this.page.locator('#checkoutModal').waitFor({ state: 'visible' }).catch(() => {}),
    this.page.waitForURL(/.*checkout.*/).catch(() => {}),
  ]);
});

// ── Assertions ────────────────────────────────────────────────────────────────

Then('the cart icon should show items', async function (this: CustomWorld) {
  // Nav cart link text changes when items are added
  const cartLink = this.page.locator('a[href="/view_cart"] .fa-shopping-cart');
  await expect(cartLink).toBeVisible();
});

Then('the cart should contain {int} products', async function (
  this: CustomWorld, expectedCount: number
) {
  const cart = new CartPage(this.page);
  const count = await cart.getCartItemCount();
  expect(count).toBe(expectedCount);
});

Then('the cart should contain at least {int} product', async function (
  this: CustomWorld, min: number
) {
  const cart = new CartPage(this.page);
  const count = await cart.getCartItemCount();
  expect(count).toBeGreaterThanOrEqual(min);
});

Then('the cart should be empty', async function (this: CustomWorld) {
  const cart = new CartPage(this.page);
  // After removing last item the page re-renders — wait for the row to detach
  await this.page.locator('tbody tr').first().waitFor({ state: 'detached' }).catch(() => {});
  const rows = await cart.cartRows.count();
  expect(rows).toBe(0);
});

Then('the product name in the cart should be visible', async function (this: CustomWorld) {
  const cart = new CartPage(this.page);
  const count = await cart.cartProductNames.count();
  expect(count).toBeGreaterThan(0);
  await expect(cart.cartProductNames.first()).toBeVisible();
});

Then('the product price in the cart should be visible', async function (this: CustomWorld) {
  const cart = new CartPage(this.page);
  await expect(cart.cartProductPrices.first()).toBeVisible();
});

Then('the product total in the cart should be visible', async function (this: CustomWorld) {
  const cart = new CartPage(this.page);
  await expect(cart.cartProductTotals.first()).toBeVisible();
});

Then('I should see the checkout modal or be redirected to login', async function (
  this: CustomWorld
) {
  // Either the checkout modal appears (guest) or we land on checkout/login
  const modal = this.page.locator('#checkoutModal');
  const isModalVisible = await modal.isVisible().catch(() => false);
  const url = this.page.url();
  expect(isModalVisible || url.includes('checkout') || url.includes('login')).toBeTruthy();
});
