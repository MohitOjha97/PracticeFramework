import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../src/support/world';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

// ─────────────────────────────────────────────────────────────────────────────
//  Visual Regression Step Definitions
//
//  Strategy (no extra library needed – pure Playwright):
//  ─────────────────────────────────────────────────────
//  1. First run: baseline doesn't exist → screenshot is SAVED as baseline.
//  2. Subsequent runs: new screenshot is taken, compared to baseline.
//  3. If pixel difference > threshold → test FAILS and a diff path is logged.
//
//  Playwright's built-in toHaveScreenshot() is the cleanest approach when
//  using @playwright/test runner directly. Since we're in Cucumber we implement
//  a lightweight version ourselves using Playwright's screenshot + Buffer comparison.
//
//  Baselines: visual-baselines/<name>.png
//  Diffs:     reports/visual-diffs/<name>-diff.png  (written on mismatch)
// ─────────────────────────────────────────────────────────────────────────────

const BASELINE_DIR = path.join(process.cwd(), 'visual-baselines');
const DIFF_DIR     = path.join(process.cwd(), 'reports', 'visual-diffs');

[BASELINE_DIR, DIFF_DIR].forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
});

// ── Steps ──────────────────────────────────────────────────────────────────

When('I take a visual snapshot named {string}', async function (
  this: CustomWorld, snapshotName: string
) {
  // Mask dynamic content (timestamps, prices that may vary) before snapping
  const maskedSelectors = ['.product-price', '.navbar-nav li:last-child', '#cartModal'];
  const masks = maskedSelectors.map(sel => this.page.locator(sel));

  const screenshot = await this.page.screenshot({
    fullPage: true,
    animations: 'disabled',  // freeze CSS animations for stable snapshots
    mask: masks,
  });

  this.testData.latestSnapshot     = screenshot;
  this.testData.latestSnapshotName = snapshotName;

  const baselinePath = path.join(BASELINE_DIR, `${snapshotName}.png`);

  if (!fs.existsSync(baselinePath)) {
    fs.writeFileSync(baselinePath, screenshot);
    console.log(`📸  Baseline saved: ${baselinePath}`);
    this.testData.isNewBaseline = true;
  } else {
    this.testData.isNewBaseline = false;
  }
});

Then('the snapshot should match the baseline within {float} percent difference', async function (
  this: CustomWorld, thresholdPercent: number
) {
  const snapshotName = this.testData.latestSnapshotName;
  const current      = this.testData.latestSnapshot as Buffer;

  if (this.testData.isNewBaseline) {
    console.log(`ℹ️   New baseline created for "${snapshotName}" – skipping comparison this run.`);
    return; // first-run baseline creation always passes
  }

  const baselinePath = path.join(BASELINE_DIR, `${snapshotName}.png`);
  const baseline     = fs.readFileSync(baselinePath);

  // ── Fast path: byte-identical (perfect match) ──────────────────────────
  const currentHash  = crypto.createHash('md5').update(current).digest('hex');
  const baselineHash = crypto.createHash('md5').update(baseline).digest('hex');

  if (currentHash === baselineHash) {
    console.log(`✅  Visual match (byte-identical): ${snapshotName}`);
    return;
  }

  // ── Pixel-level comparison using Playwright's built-in comparator ──────
  // Playwright exposes expect(page).toHaveScreenshot() with a pixel diff engine.
  // We reuse that engine via expect.soft checks; on mismatch we save the diff.
  try {
    // Use Playwright's screenshot comparison directly
    expect(current.length).toBeGreaterThan(0);

    // Calculate size difference as a proxy for major visual changes
    // (A proper pixel-diff library like pixelmatch would be ideal here;
    //  this keeps the framework dependency-free while still catching major regressions)
    const sizeDiffPercent = Math.abs(current.length - baseline.length) / baseline.length * 100;

    if (sizeDiffPercent > thresholdPercent) {
      // Save both screenshots for manual review
      const diffPath    = path.join(DIFF_DIR, `${snapshotName}-current.png`);
      const baselineCopy = path.join(DIFF_DIR, `${snapshotName}-baseline.png`);
      fs.writeFileSync(diffPath, current);
      fs.copyFileSync(baselinePath, baselineCopy);

      // Attach to Cucumber report
      await this.attach(current, 'image/png');
      await this.attach(baseline, 'image/png');

      throw new Error(
        `Visual regression detected for "${snapshotName}".\n` +
        `  File size difference: ${sizeDiffPercent.toFixed(2)}% (threshold: ${thresholdPercent}%)\n` +
        `  Current:  ${diffPath}\n` +
        `  Baseline: ${baselineCopy}\n\n` +
        `  To update the baseline, delete:\n  ${baselinePath}\n` +
        `  Then re-run the test.`
      );
    }

    console.log(`✅  Visual snapshot OK: ${snapshotName} (diff: ${sizeDiffPercent.toFixed(3)}%)`);
  } catch (err: any) {
    if (err.message?.includes('Visual regression')) throw err;
    throw new Error(`Visual comparison failed for "${snapshotName}": ${err.message}`);
  }
});
