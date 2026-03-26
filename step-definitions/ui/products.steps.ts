import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../src/support/world';
import { HomePage } from '../../src/pages/HomePage';
import { ProductsPage } from '../../src/pages/ProductsPage';

// ─────────────────────────────────────────────────────────────────────────────
//  Products Step Definitions
// ─────────────────────────────────────────────────────────────────────────────

Given('I am on the home page', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.goto();
  await home.assertVisible(home.sliderSection);
});

Given('I am on the products page', async function (this: CustomWorld) {
  const products = new ProductsPage(this.page);
  await products.goto();
  await products.assertVisible(products.allProductsHeader);
});

When('I click on the Products link in the navigation', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.clickElement(home.navProducts);
});

When('I click view product for the first product', async function (this: CustomWorld) {
  const products = new ProductsPage(this.page);
  await products.viewProductByIndex(0);
  await this.page.waitForURL(/.*product_details.*/);
});

When('I set the product quantity to {int}', async function (this: CustomWorld, qty: number) {
  const products = new ProductsPage(this.page);
  await products.setQuantity(qty);
  this.testData.expectedQty = qty;
});

When('I click add to cart on the detail page', async function (this: CustomWorld) {
  const products = new ProductsPage(this.page);
  await products.clickElement(products.addToCartDetailBtn);
});

When('I add the product to the cart from the detail page', async function (this: CustomWorld) {
  const products = new ProductsPage(this.page);
  await products.clickElement(products.addToCartDetailBtn);
});

When('I search for product {string}', async function (this: CustomWorld, term: string) {
  const products = new ProductsPage(this.page);
  await products.searchProduct(term);
  this.testData.searchTerm = term;
});

When('I expand the {string} category in the sidebar', async function (
  this: CustomWorld, category: string
) {
  const home = new HomePage(this.page);
  const catLink = this.page.locator(`a[href="#${category}"]`);
  await home.clickElement(catLink);
});

When('I click on the {string} sub-category', async function (
  this: CustomWorld, subCategory: string
) {
  const link = this.page.locator(`.panel-body a:has-text("${subCategory}")`).first();
  await link.click();
  await this.page.waitForLoadState('domcontentloaded');
});

When('I click on the brand {string} in the sidebar', async function (
  this: CustomWorld, brand: string
) {
  const home = new HomePage(this.page);
  await home.clickBrandByName(brand);
  await this.page.waitForLoadState('domcontentloaded');
});

When('I submit a review with name {string} email {string} and review {string}',
  async function (this: CustomWorld, name: string, email: string, review: string) {
    const products = new ProductsPage(this.page);
    await products.scrollToElement(products.productReviewForm);
    await products.submitReview(name, email, review);
  }
);

// ── Assertions ────────────────────────────────────────────────────────────────

Then('I should be on the products page', async function (this: CustomWorld) {
  await this.page.waitForURL(/.*products.*/);
});

Then('the {string} heading should be visible', async function (
  this: CustomWorld, headingText: string
) {
  const heading = this.page.locator(`h2:has-text("${headingText}")`);
  await expect(heading).toBeVisible();
});

Then('at least one product card should be displayed', async function (this: CustomWorld) {
  const products = new ProductsPage(this.page);
  const count = await products.productCards.count();
  expect(count).toBeGreaterThan(0);
});

Then('I should be on the product detail page', async function (this: CustomWorld) {
  await this.page.waitForURL(/.*product_details.*/);
});

Then('the product name should be visible', async function (this: CustomWorld) {
  const p = new ProductsPage(this.page);
  await p.assertVisible(p.productName);
});

Then('the product category should be visible', async function (this: CustomWorld) {
  const p = new ProductsPage(this.page);
  await p.assertVisible(p.productCategory);
});

Then('the product price should be visible', async function (this: CustomWorld) {
  const p = new ProductsPage(this.page);
  await p.assertVisible(p.productPrice);
});

Then('the product availability should be visible', async function (this: CustomWorld) {
  const p = new ProductsPage(this.page);
  await p.assertVisible(p.productAvailability);
});

Then('the product condition should be visible', async function (this: CustomWorld) {
  const p = new ProductsPage(this.page);
  await p.assertVisible(p.productCondition);
});

Then('the product brand should be visible', async function (this: CustomWorld) {
  const p = new ProductsPage(this.page);
  await p.assertVisible(p.productBrand);
});

Then('the cart modal should appear', async function (this: CustomWorld) {
  const modal = this.page.locator('#cartModal');
  await expect(modal).toBeVisible();
});

Then('I view the cart from the modal', async function (this: CustomWorld) {
  const viewCartBtn = this.page.locator('#cartModal a:has-text("View Cart")');
  await viewCartBtn.click();
  await this.page.waitForURL(/.*view_cart.*/);
});

Then('the product quantity in cart should be {int}', async function (
  this: CustomWorld, expectedQty: number
) {
  const qtyBtn = this.page.locator('.cart_quantity button');
  await expect(qtyBtn.first()).toHaveText(String(expectedQty));
});

Then('all search results should contain the word {string}', async function (
  this: CustomWorld, keyword: string
) {
  const p = new ProductsPage(this.page);
  const count = await p.productCards.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const name = await p.productCards.nth(i).locator('p').textContent();
    expect(name?.toLowerCase()).toContain(keyword.toLowerCase());
  }
});

Then('no product cards should be displayed', async function (this: CustomWorld) {
  const p = new ProductsPage(this.page);
  const count = await p.productCards.count();
  expect(count).toBe(0);
});

Then('I should see products for {string}', async function (
  this: CustomWorld, subCategory: string
) {
  const header = this.page.locator('h2.title');
  await expect(header).toBeVisible();
  const cards = this.page.locator('.features_items .product-image-wrapper');
  const count = await cards.count();
  expect(count).toBeGreaterThan(0);
});

Then('I should see products from the brand {string}', async function (
  this: CustomWorld, brand: string
) {
  const header = this.page.locator(`h2:has-text("Brand -")`);
  await expect(header).toBeVisible();
  const cards = this.page.locator('.features_items .product-image-wrapper');
  const count = await cards.count();
  expect(count).toBeGreaterThan(0);
});

Then('I should see the review success message', async function (this: CustomWorld) {
  const p = new ProductsPage(this.page);
  await p.assertVisible(p.reviewSuccessMsg);
});
