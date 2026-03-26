import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../src/support/world';
import { CheckoutPage } from '../../src/pages/CartCheckoutPage';

// ─────────────────────────────────────────────────────────────────────────────
//  Checkout Step Definitions
// ─────────────────────────────────────────────────────────────────────────────

Then('I should be on the checkout page', async function (this: CustomWorld) {
  await this.page.waitForURL(/.*checkout.*/);
  const checkout = new CheckoutPage(this.page);
  await checkout.assertVisible(checkout.deliveryAddressSection);
});

Then('the delivery address should be visible', async function (this: CustomWorld) {
  const checkout = new CheckoutPage(this.page);
  await checkout.assertVisible(checkout.deliveryAddressSection);
});

Then('the billing address should be visible', async function (this: CustomWorld) {
  const checkout = new CheckoutPage(this.page);
  await checkout.assertVisible(checkout.billingAddressSection);
});

Then('the order summary should show products', async function (this: CustomWorld) {
  const checkout = new CheckoutPage(this.page);
  const count = await checkout.orderProductRows.count();
  expect(count).toBeGreaterThan(0);
});

When('I enter the order comment {string}', async function (
  this: CustomWorld, comment: string
) {
  const checkout = new CheckoutPage(this.page);
  await checkout.fillField(checkout.orderCommentBox, comment);
});

When('I click place order', async function (this: CustomWorld) {
  const checkout = new CheckoutPage(this.page);
  await checkout.clickElement(checkout.placeOrderBtn);
  await this.page.waitForLoadState('domcontentloaded');
});

Then('I should be on the payment page', async function (this: CustomWorld) {
  await this.page.waitForURL(/.*payment.*/);
  const checkout = new CheckoutPage(this.page);
  await checkout.assertVisible(checkout.cardNameInput);
});

When('I enter card name {string}', async function (this: CustomWorld, name: string) {
  const checkout = new CheckoutPage(this.page);
  await checkout.fillField(checkout.cardNameInput, name);
});

When('I enter card number {string}', async function (this: CustomWorld, number: string) {
  const checkout = new CheckoutPage(this.page);
  await checkout.fillField(checkout.cardNumberInput, number);
});

When('I enter CVC {string}', async function (this: CustomWorld, cvc: string) {
  const checkout = new CheckoutPage(this.page);
  await checkout.fillField(checkout.cvcInput, cvc);
});

When('I enter expiry month {string} and year {string}', async function (
  this: CustomWorld, month: string, year: string
) {
  const checkout = new CheckoutPage(this.page);
  await checkout.fillField(checkout.expiryMonthInput, month);
  await checkout.fillField(checkout.expiryYearInput, year);
});

When('I click pay and confirm order', async function (this: CustomWorld) {
  const checkout = new CheckoutPage(this.page);
  await checkout.clickElement(checkout.payAndConfirmBtn);
  await this.page.waitForLoadState('domcontentloaded');
});

Then('I should see the order success message', async function (this: CustomWorld) {
  const checkout = new CheckoutPage(this.page);
  // Try both possible success selectors
  const successHeader = this.page.locator('h2[data-qa="order-placed"], .order-placed h2, p:has-text("Congratulations")');
  await expect(successHeader.first()).toBeVisible({ timeout: 15000 });
});

Then('the download invoice button should be visible', async function (this: CustomWorld) {
  const checkout = new CheckoutPage(this.page);
  await checkout.assertVisible(checkout.downloadInvoiceBtn);
});
