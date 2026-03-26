import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../src/support/world';
import { LoginPage } from '../../src/pages/LoginPage';
import { RegisterPage } from '../../src/pages/RegisterPage';
import { HomePage } from '../../src/pages/HomePage';

// ─────────────────────────────────────────────────────────────────────────────
//  Authentication Step Definitions
// ─────────────────────────────────────────────────────────────────────────────

Given('I am on the login page', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page);
  await loginPage.goto();
  await loginPage.assertVisible(loginPage.loginFormHeader);
});

Given('I am logged in as {string} with password {string}', async function (
  this: CustomWorld, email: string, password: string
) {
  const loginPage = new LoginPage(this.page);
  await loginPage.goto();
  await loginPage.loginWith(email, password);
  const home = new HomePage(this.page);
  await home.assertVisible(home.navLoggedInUser);
});

When('I login with email {string} and password {string}', async function (
  this: CustomWorld, email: string, password: string
) {
  const loginPage = new LoginPage(this.page);
  await loginPage.loginWith(email, password);
});

When('I click the login button without entering credentials', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page);
  await loginPage.clickElement(loginPage.loginButton);
});

When('I enter a new user name {string} and email {string}', async function (
  this: CustomWorld, name: string, email: string
) {
  // Replace <timestamp> placeholder for unique emails
  const resolvedEmail = email.replace('<timestamp>', String(Date.now()));
  this.testData.registerEmail = resolvedEmail;
  const loginPage = new LoginPage(this.page);
  await loginPage.startRegistration(name, resolvedEmail);
});

When('I click the signup button', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page);
  await loginPage.clickElement(loginPage.registerButton);
});

When('I fill in the account details with password {string} day {string} month {string} year {string}',
  async function (this: CustomWorld, password: string, day: string, month: string, year: string) {
    const registerPage = new RegisterPage(this.page);
    await registerPage.fillAccountInfo(password, day, month, year);
  }
);

When('I fill in the address details', async function (this: CustomWorld) {
  const registerPage = new RegisterPage(this.page);
  await registerPage.fillAddressInfo({
    firstName: 'Playwright',
    lastName: 'Tester',
    address1: '123 Test Street',
    country: 'India',
    state: 'West Bengal',
    city: 'Kolkata',
    zipcode: '700001',
    mobile: '9876543210',
  });
});

When('I submit the registration', async function (this: CustomWorld) {
  const registerPage = new RegisterPage(this.page);
  await registerPage.submitRegistration();
});

When('I continue after account creation', async function (this: CustomWorld) {
  const registerPage = new RegisterPage(this.page);
  await registerPage.clickElement(registerPage.continueBtn);
});

When('I click the logout button', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.clickElement(home.navLogout);
});

When('I click the delete account button', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.clickElement(home.navDeleteAccount);
});

// ── Assertions ────────────────────────────────────────────────────────────────

Then('I should be logged in successfully', async function (this: CustomWorld) {
  const home = new HomePage(this.page);
  await home.assertVisible(home.navLoggedInUser);
});

Then('the navigation should show {string}', async function (this: CustomWorld, text: string) {
  const home = new HomePage(this.page);
  await home.assertContainsText(home.navLoggedInUser, text);
});

Then('I should see the login error message', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page);
  await loginPage.assertVisible(loginPage.loginErrorMsg);
});

Then('the login form should display required field validation', async function (this: CustomWorld) {
  // HTML5 validation prevents submit – email field should be focused/invalid
  const isValid = await this.page.evaluate(() => {
    const email = document.querySelector('input[data-qa="login-email"]') as HTMLInputElement;
    return email?.validity.valid;
  });
  expect(isValid).toBeFalsy();
});

Then('I should be on the account information page', async function (this: CustomWorld) {
  await this.page.waitForURL(/.*signup.*/);
  const header = this.page.locator('h2:has-text("Enter Account Information")');
  await expect(header).toBeVisible();
});

Then('I should see the account created confirmation', async function (this: CustomWorld) {
  const registerPage = new RegisterPage(this.page);
  await registerPage.assertVisible(registerPage.accountCreatedHeader);
  await registerPage.assertContainsText(registerPage.accountCreatedHeader, 'Account Created');
});

Then('I should see the existing email error message', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page);
  await loginPage.assertVisible(loginPage.registerErrorMsg);
});

Then('I should be redirected to the login page', async function (this: CustomWorld) {
  await this.page.waitForURL(/.*login.*/);
  const loginPage = new LoginPage(this.page);
  await loginPage.assertVisible(loginPage.loginFormHeader);
});

Then('I should see the account deleted confirmation', async function (this: CustomWorld) {
  const header = this.page.locator('h2[data-qa="account-deleted"]');
  await expect(header).toBeVisible();
  await expect(header).toContainText('Account Deleted');
});
