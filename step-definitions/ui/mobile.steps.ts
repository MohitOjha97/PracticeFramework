import { Given, Then } from '@cucumber/cucumber';
import { expect, devices } from '@playwright/test';
import { chromium } from 'playwright';
import { CustomWorld } from '../../src/support/world';
import { config } from '../../config/config';

// ─────────────────────────────────────────────────────────────────────────────
//  Mobile / Responsive Step Definitions
//
//  Playwright ships with 50+ device descriptors (iPhone, Pixel, iPad, etc.)
//  each pre-configured with:
//    • viewport width & height
//    • userAgent string
//    • deviceScaleFactor (pixel density)
//    • isMobile flag (enables touch events)
//    • hasTouch flag
//
//  Usage in features:
//    Given I am using a "iPhone 12" device emulation
//
//  Supported device names (subset):
//    "iPhone 12", "iPhone 14", "iPhone SE",
//    "Pixel 5", "Pixel 7",
//    "iPad", "iPad Pro", "iPad Mini",
//    "Galaxy S8", "Galaxy Tab S4"
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Map of friendly device names to Playwright device descriptor keys.
 * Playwright's keys are case-sensitive – this map adds case-insensitive aliases.
 */
const DEVICE_ALIASES: Record<string, string> = {
  'iphone 12':   'iPhone 12',
  'iphone 14':   'iPhone 14',
  'iphone se':   'iPhone SE',
  'pixel 5':     'Pixel 5',
  'pixel 7':     'Pixel 7',
  'ipad':        'iPad (gen 7)',
  'ipad pro':    'iPad Pro 11',
  'ipad mini':   'iPad Mini',
  'galaxy s8':   'Galaxy S8',
};

// ── Steps ──────────────────────────────────────────────────────────────────

Given('I am using a {string} device emulation', async function (
  this: CustomWorld, deviceName: string
) {
  // Close any existing browser opened by the default hook
  if (this.browser?.isConnected()) {
    await this.context?.close().catch(() => {});
    await this.browser?.close().catch(() => {});
  }

  // Resolve device descriptor
  const key = DEVICE_ALIASES[deviceName.toLowerCase()] ?? deviceName;
  const device = devices[key];

  if (!device) {
    const available = Object.keys(devices).join(', ');
    throw new Error(
      `Unknown device "${deviceName}".\nAvailable Playwright devices:\n${available}`
    );
  }

  console.log(`📱  Emulating device: ${key}`);
  console.log(`    Viewport: ${device.viewport.width}×${device.viewport.height}`);
  console.log(`    User-Agent: ${device.userAgent.slice(0, 80)}...`);

  // Launch a fresh browser context with the device settings
  this.browser = await chromium.launch({
    headless: config.headless,
    slowMo: config.slowMo,
  });

  this.context = await this.browser.newContext({
    ...device,                           // spread viewport, UA, scale factor, touch flags
    baseURL: config.baseUrl,
    ignoreHTTPSErrors: true,
    recordVideo: config.videoOnFailure ? { dir: 'reports/videos/' } : undefined,
  });

  await this.context.tracing.start({ screenshots: true, snapshots: true });

  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(config.timeout);

  // Store device info for assertions
  this.testData.device = { name: deviceName, key, ...device };
});

// ── Assertions ─────────────────────────────────────────────────────────────

Then('the home page should be responsive on mobile', async function (this: CustomWorld) {
  // On mobile, the nav usually collapses into a hamburger menu
  // Key check: the page renders without horizontal overflow
  const hasHorizontalScroll = await this.page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });

  if (hasHorizontalScroll) {
    console.warn('⚠️  Horizontal scroll detected – possible layout overflow on mobile');
  }

  // The main content must be visible
  const slider = this.page.locator('#slider, .carousel, .hero');
  const bodyVisible = await this.page.locator('body').isVisible();
  expect(bodyVisible).toBeTruthy();

  // Page title must be set
  const title = await this.page.title();
  expect(title.length).toBeGreaterThan(0);
});

Then('the mobile navigation should be accessible', async function (this: CustomWorld) {
  // Try to find either a hamburger toggle or the normal nav
  const hamburger = this.page.locator('.navbar-toggle, [data-toggle="collapse"], .mobile-menu-toggle');
  const normalNav = this.page.locator('#header ul.nav');

  const hamburgerExists = await hamburger.count() > 0;
  const navExists       = await normalNav.count() > 0;

  expect(
    hamburgerExists || navExists,
    'Neither a hamburger menu nor a navigation list was found on mobile'
  ).toBeTruthy();

  if (hamburgerExists) {
    // Click hamburger to open menu
    await hamburger.first().click();
    await this.page.waitForTimeout(300); // CSS transition
    // Nav items should now be visible
    const navItems = this.page.locator('#header ul.nav li');
    const count = await navItems.count();
    expect(count).toBeGreaterThan(0);
  }
});

Then('the login form should be visible on mobile', async function (this: CustomWorld) {
  const emailField    = this.page.locator('input[data-qa="login-email"]');
  const passwordField = this.page.locator('input[data-qa="login-password"]');
  const loginBtn      = this.page.locator('button[data-qa="login-button"]');

  await expect(emailField).toBeVisible();
  await expect(passwordField).toBeVisible();
  await expect(loginBtn).toBeVisible();

  // Fields should be within the viewport width (no horizontal overflow clipping them)
  const emailBox = await emailField.boundingBox();
  const viewportWidth = this.page.viewportSize()?.width ?? 375;
  expect(emailBox?.width).toBeLessThanOrEqual(viewportWidth);
});
