import { Page, Locator } from 'playwright';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // ── Login Form ────────────────────────────────────────────────
  readonly loginEmail: Locator;
  readonly loginPassword: Locator;
  readonly loginButton: Locator;
  readonly loginErrorMsg: Locator;
  readonly loginFormHeader: Locator;

  // ── Register Form ─────────────────────────────────────────────
  readonly registerName: Locator;
  readonly registerEmail: Locator;
  readonly registerButton: Locator;
  readonly registerFormHeader: Locator;
  readonly registerErrorMsg: Locator;

  constructor(page: Page) {
    super(page);

    // Login
    this.loginEmail     = page.locator('input[data-qa="login-email"]');
    this.loginPassword  = page.locator('input[data-qa="login-password"]');
    this.loginButton    = page.locator('button[data-qa="login-button"]');
    this.loginErrorMsg  = page.locator('p:has-text("Your email or password is incorrect!")');
    this.loginFormHeader = page.locator('h2:has-text("Login to your account")');

    // Register
    this.registerName   = page.locator('input[data-qa="signup-name"]');
    this.registerEmail  = page.locator('input[data-qa="signup-email"]');
    this.registerButton = page.locator('button[data-qa="signup-button"]');
    this.registerFormHeader = page.locator('h2:has-text("New User Signup!")');
    this.registerErrorMsg   = page.locator('p:has-text("Email Address already exist!")');
  }

  async goto(): Promise<void> {
    await this.navigate('/login');
  }

  async loginWith(email: string, password: string): Promise<void> {
    await this.fillField(this.loginEmail, email);
    await this.fillField(this.loginPassword, password);
    await this.clickElement(this.loginButton);
  }

  async startRegistration(name: string, email: string): Promise<void> {
    await this.fillField(this.registerName, name);
    await this.fillField(this.registerEmail, email);
    await this.clickElement(this.registerButton);
  }
}
