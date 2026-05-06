import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../src/support/world';
import { HomePage } from '../../src/pages/HomePage';
import { ContactUsPage } from '../../src/pages/ContactUsPage';
import * as path from 'path';

// ─────────────────────────────────────────────────────────────────────────────
//  Home, Contact Us, Navigation Step Definitions
// ─────────────────────────────────────────────────────────────────────────────

// ── Navigation ─────────────────────────────────────────────────────────────

Then('the page title should contain {string}', async function (
  this: CustomWorld, titlePart: string
) {
  const title = await this.page.title();
  expect(title).toContain(titlePart);
});

Then('the slider section should be visible', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.assertVisible(home.sliderSection);
});

Then('the featured products section should be visible', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.assertVisible(home.featuredProductsHeader);
});

Then('the categories panel should be visible', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.assertVisible(home.categoriesPanel);
});

Then('the brands panel should be visible', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.assertVisible(home.brandsPanel);
});

Then('the {string} nav link should be visible', async function (
  this: CustomWorld, linkText: string
) {
  const link = this.page.locator(`#header a:has-text("${linkText}")`).first();
  await expect(link).toBeVisible();
});

When('I click on the Test Cases link in the navigation', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.clickElement(home.navTestCases);
});

Then('I should be on the test cases page', async function (this: CustomWorld) {
  await this.page.waitForURL(/.*test_cases.*/);
});

Then('the page should list test cases', async function (this: CustomWorld) {
  const testCaseItems = this.page.locator('.panel-group .panel');
  const count = await testCaseItems.count();
  expect(count).toBeGreaterThan(0);
});

Then('I should be on the home page', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.assertVisible(home.sliderSection);
});

// ── Subscription ───────────────────────────────────────────────────────────

When('I scroll to the subscription section', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.scrollToElement(home.subscriptionHeader);
});

When('I subscribe with email {string}', async function (this: CustomWorld, email: string) {
  const resolvedEmail = email.replace('<timestamp>', String(Date.now()));
  const home = new HomePage(this.page);
  await home.subscribeTo(resolvedEmail);
});

Then('I should see the subscription success message', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.assertVisible(home.subscriptionSuccessAlert);
});

// ── Scroll ─────────────────────────────────────────────────────────────────

When('I scroll to the bottom of the page', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.scrollToBottom();
  // Wait for the scroll-to-top button to become visible (confirms bottom reached)
  await home.scrollToTopBtn.waitFor({ state: 'visible' }).catch(() => {});
});

When('I click the scroll to top button', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.scrollToTop();
  // Wait until scrollY is near zero rather than a fixed delay
  await this.page.waitForFunction(() => window.scrollY < 100);
});

Then('the page should scroll to the top', async function (this: CustomWorld) {
  const scrollY = await this.page.evaluate(() => window.scrollY);
  expect(scrollY).toBeLessThan(200);
});

// ── Contact Us ─────────────────────────────────────────────────────────────

Given('I am on the contact us page', async function (this: CustomWorld) {
  const contact = new ContactUsPage(this.page);
  await contact.goto();
  await contact.assertVisible(contact.pageHeader);
});

Then('the {string} header should be visible', async function (
  this: CustomWorld, headerText: string
) {
  const header = this.page.locator(`h2:has-text("${headerText}")`);
  await expect(header).toBeVisible();
});

When('I fill in the contact form with name {string} email {string} subject {string} and message {string}',
  async function (this: CustomWorld, name: string, email: string, subject: string, message: string) {
    const contact = new ContactUsPage(this.page);
    await contact.fillContactForm({ name, email, subject, message });
  }
);

When('I upload a test file', async function (this: CustomWorld) {
  const contact = new ContactUsPage(this.page);
  // Use an existing file from the project for upload testing
  const filePath = path.join(process.cwd(), 'fixtures', 'testData.ts');
  await contact.uploadFile(filePath);
});

When('I submit the contact form', async function (this: CustomWorld) {
  const contact = new ContactUsPage(this.page);
  await contact.submitForm();
  await this.page.waitForLoadState('domcontentloaded');
});

Then('I should see the contact success message', async function (this: CustomWorld) {
  const contact = new ContactUsPage(this.page);
  await contact.assertVisible(contact.successMsg);
  await contact.assertContainsText(contact.successMsg, 'Success');
});

When('I click the home button on contact page', async function (this: CustomWorld) {
  const contact = new ContactUsPage(this.page);
  await contact.clickElement(contact.homeBtn);
  await this.page.waitForLoadState('domcontentloaded');
});
