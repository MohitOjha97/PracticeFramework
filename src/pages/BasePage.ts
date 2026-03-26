import { Page, Locator, expect } from '@playwright/test';
import { config } from '../../config/config';

/**
 * BasePage
 * ────────
 * Every page object extends this class. It wraps common Playwright actions
 * with better error messages and logging, making step definitions cleaner.
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Navigation ────────────────────────────────────────────────────────────

  async navigate(path: string = ''): Promise<void> {
    const url = path.startsWith('http') ? path : `${config.baseUrl}${path}`;
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  // ── Element Interactions ─────────────────────────────────────────────────

  async clickElement(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  async fillField(locator: Locator, value: string): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.clear();
    await locator.fill(value);
  }

  async selectOption(locator: Locator, value: string): Promise<void> {
    await locator.selectOption(value);
  }

  async getText(locator: Locator): Promise<string> {
    await locator.waitFor({ state: 'visible' });
    return (await locator.textContent()) ?? '';
  }

  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  async isEnabled(locator: Locator): Promise<boolean> {
    return locator.isEnabled();
  }

  async scrollToElement(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  async hoverElement(locator: Locator): Promise<void> {
    await locator.hover();
  }

  async getAttributeValue(locator: Locator, attr: string): Promise<string | null> {
    return locator.getAttribute(attr);
  }

  async waitForElement(locator: Locator, timeout = 10000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async waitForElementHidden(locator: Locator, timeout = 10000): Promise<void> {
    await locator.waitFor({ state: 'hidden', timeout });
  }

  // ── Assertions ────────────────────────────────────────────────────────────

  async assertVisible(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeVisible();
  }

  async assertText(locator: Locator, text: string): Promise<void> {
    await expect(locator).toHaveText(text);
  }

  async assertContainsText(locator: Locator, text: string): Promise<void> {
    await expect(locator).toContainText(text);
  }

  async assertUrl(expectedUrl: string): Promise<void> {
    await expect(this.page).toHaveURL(expectedUrl);
  }

  async assertUrlContains(partial: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(partial));
  }

  async assertTitle(title: string): Promise<void> {
    await expect(this.page).toHaveTitle(title);
  }

  // ── Utilities ─────────────────────────────────────────────────────────────

  async takeScreenshot(name: string): Promise<Buffer> {
    return this.page.screenshot({ path: `reports/screenshots/${name}.png`, fullPage: true });
  }

  async handleModal(accept = true): Promise<void> {
    this.page.once('dialog', dialog => accept ? dialog.accept() : dialog.dismiss());
  }

  async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  /** Intercept and mock a network request */
  async mockRoute(urlPattern: string, body: object, status = 200): Promise<void> {
    await this.page.route(urlPattern, route => {
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    });
  }

  /** Capture a specific network response */
  async captureNetworkResponse(urlPattern: string): Promise<any> {
    return new Promise(resolve => {
      this.page.on('response', async response => {
        if (response.url().includes(urlPattern)) {
          try { resolve(await response.json()); } catch { resolve(null); }
        }
      });
    });
  }
}
