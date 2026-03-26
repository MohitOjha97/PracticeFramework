import {
  Before, After, BeforeAll, AfterAll,
  BeforeStep, AfterStep,
  Status, ITestCaseHookParameter, ITestStepHookParameter
} from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import * as fs from 'fs';
import * as path from 'path';

// ── Ensure report directories exist ──────────────────────────────────────────
BeforeAll(async function () {
  const dirs = ['reports', 'reports/screenshots', 'reports/videos', 'reports/traces'];
  dirs.forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });
  console.log('\n🚀  Automation Exercise Framework – Starting Test Run\n');
});

AfterAll(async function () {
  console.log('\n✅  All tests completed. Check /reports for results.\n');
});

// ── Before each scenario ──────────────────────────────────────────────────────
Before({ tags: '@ui or not @api' }, async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  this.scenarioName = scenario.pickle.name;
  await this.openBrowser();
});

Before({ tags: '@api' }, async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  this.scenarioName = scenario.pickle.name;
  await this.initApiContext();
});

// Scenarios that need BOTH browser + API context
Before({ tags: '@ui and @api' }, async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  this.scenarioName = scenario.pickle.name;
  await this.openBrowser();
  await this.initApiContext();
});

// ── After each scenario ───────────────────────────────────────────────────────
After(async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  const status = scenario.result?.status;
  const scenarioName = scenario.pickle.name.replace(/\s+/g, '_');

  // ── Screenshot on failure ─────────────────────────────────────
  if (status === Status.FAILED && this.page) {
    const screenshotPath = `reports/screenshots/${scenarioName}_${Date.now()}.png`;
    const screenshot = await this.page.screenshot({ path: screenshotPath, fullPage: true });
    // Attach screenshot to Cucumber report
    await this.attach(screenshot, 'image/png');
    console.log(`📸  Screenshot saved: ${screenshotPath}`);
  }

  // ── Attach page HTML on failure (for deep debugging) ─────────
  if (status === Status.FAILED && this.page) {
    try {
      const html = await this.page.content();
      await this.attach(html, 'text/html');
    } catch (_) { /* page may already be closed */ }
  }

  await this.closeBrowser();
});

// ── Step-level screenshot (optional, disabled by default) ────────────────────
// Uncomment the lines below to capture a screenshot after EVERY step.
//
// AfterStep(async function (this: CustomWorld, step: ITestStepHookParameter) {
//   if (this.page) {
//     const img = await this.page.screenshot({ fullPage: false });
//     await this.attach(img, 'image/png');
//   }
// });
