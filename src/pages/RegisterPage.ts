import { Page, Locator } from 'playwright';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  // ── Account Info ──────────────────────────────────────────────
  readonly titleMr: Locator;
  readonly titleMrs: Locator;
  readonly passwordField: Locator;
  readonly dobDay: Locator;
  readonly dobMonth: Locator;
  readonly dobYear: Locator;
  readonly newsletterCheckbox: Locator;
  readonly offersCheckbox: Locator;

  // ── Address Info ──────────────────────────────────────────────
  readonly firstNameField: Locator;
  readonly lastNameField: Locator;
  readonly companyField: Locator;
  readonly address1Field: Locator;
  readonly address2Field: Locator;
  readonly countrySelect: Locator;
  readonly stateField: Locator;
  readonly cityField: Locator;
  readonly zipcodeField: Locator;
  readonly mobileNumberField: Locator;

  // ── Submit ────────────────────────────────────────────────────
  readonly createAccountBtn: Locator;
  readonly accountCreatedHeader: Locator;
  readonly continueBtn: Locator;

  constructor(page: Page) {
    super(page);

    // Account
    this.titleMr       = page.locator('#id_gender1');
    this.titleMrs      = page.locator('#id_gender2');
    this.passwordField = page.locator('#password');
    this.dobDay        = page.locator('#days');
    this.dobMonth      = page.locator('#months');
    this.dobYear       = page.locator('#years');
    this.newsletterCheckbox = page.locator('#newsletter');
    this.offersCheckbox     = page.locator('#optin');

    // Address
    this.firstNameField  = page.locator('#first_name');
    this.lastNameField   = page.locator('#last_name');
    this.companyField    = page.locator('#company');
    this.address1Field   = page.locator('#address1');
    this.address2Field   = page.locator('#address2');
    this.countrySelect   = page.locator('#country');
    this.stateField      = page.locator('#state');
    this.cityField       = page.locator('#city');
    this.zipcodeField    = page.locator('#zipcode');
    this.mobileNumberField = page.locator('#mobile_number');

    // Submit
    this.createAccountBtn   = page.locator('button[data-qa="create-account"]');
    this.accountCreatedHeader = page.locator('h2[data-qa="account-created"]');
    this.continueBtn        = page.locator('a[data-qa="continue-button"]');
  }

  async fillAccountInfo(password: string, day: string, month: string, year: string): Promise<void> {
    await this.clickElement(this.titleMr);
    await this.fillField(this.passwordField, password);
    await this.selectOption(this.dobDay, day);
    await this.selectOption(this.dobMonth, month);
    await this.selectOption(this.dobYear, year);
  }

  async fillAddressInfo(data: {
    firstName: string; lastName: string; company?: string;
    address1: string; address2?: string; country: string;
    state: string; city: string; zipcode: string; mobile: string;
  }): Promise<void> {
    await this.fillField(this.firstNameField, data.firstName);
    await this.fillField(this.lastNameField, data.lastName);
    if (data.company) await this.fillField(this.companyField, data.company);
    await this.fillField(this.address1Field, data.address1);
    if (data.address2) await this.fillField(this.address2Field, data.address2);
    await this.selectOption(this.countrySelect, data.country);
    await this.fillField(this.stateField, data.state);
    await this.fillField(this.cityField, data.city);
    await this.fillField(this.zipcodeField, data.zipcode);
    await this.fillField(this.mobileNumberField, data.mobile);
  }

  async submitRegistration(): Promise<void> {
    await this.clickElement(this.createAccountBtn);
  }
}
