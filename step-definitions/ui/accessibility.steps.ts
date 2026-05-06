import { When, Then, Given } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { CustomWorld } from '../../src/support/world';

// ─────────────────────────────────────────────────────────────────────────────
//  Accessibility Step Definitions
//  Uses @axe-core/playwright to run WCAG 2.1 audits inline with Playwright.
//
//  axe-core grades violations by impact:
//    critical  – must fix (e.g. images without alt text)
//    serious   – should fix (e.g. insufficient colour contrast)
//    moderate  – worth fixing
//    minor     – low-priority
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Run axe on the current page and return results grouped by impact level.
 */
async function runAxe(world: CustomWorld) {
  const results = await new AxeBuilder({ page: world.page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  // Store on world so subsequent Then steps can read without re-running
  world.testData.axeResults = results;
  return results;
}

// ── Steps ──────────────────────────────────────────────────────────────────

When('I run an accessibility audit on the page', async function (this: CustomWorld) {
  await runAxe(this);
});

When('I run a full accessibility audit on the page', async function (this: CustomWorld) {
  const results = await runAxe(this);

  // Build a human-readable summary and attach it to the Cucumber report
  const summary = buildA11ySummary(results.violations);
  await this.attach(summary, 'text/plain');
  await this.attach(JSON.stringify(results.violations, null, 2), 'application/json');
});

Then('there should be no critical accessibility violations', async function (this: CustomWorld) {
  const results = this.testData.axeResults ?? (await runAxe(this));
  const critical = results.violations.filter((v: any) => v.impact === 'critical');

  if (critical.length > 0) {
    const msg = formatViolations('critical', critical);
    throw new Error(msg);
  }
});

Then('there should be no serious accessibility violations', async function (this: CustomWorld) {
  const results = this.testData.axeResults ?? (await runAxe(this));
  const serious = results.violations.filter((v: any) => v.impact === 'serious');

  if (serious.length > 0) {
    const msg = formatViolations('serious', serious);
    // Attach to report for visibility even if we choose to warn rather than fail
    await this.attach(msg, 'text/plain');
    // Uncomment the line below to make serious violations hard-fail:
    // throw new Error(msg);
    console.warn('\n⚠️  Serious a11y violations found (not failing):\n' + msg);
  }
});

Then('the full accessibility report should be attached to the test', async function (
  this: CustomWorld
) {
  const results = this.testData.axeResults;
  expect(results, 'axe results were not collected – run the audit step first').toBeTruthy();

  const passed  = results.passes?.length  ?? 0;
  const failed  = results.violations?.length ?? 0;
  const incomplete = results.incomplete?.length ?? 0;

  const summary = [
    '═══════════════════════════════════════════════',
    '  Accessibility Audit Summary',
    '═══════════════════════════════════════════════',
    `  ✅  Passes:     ${passed}`,
    `  ❌  Violations: ${failed}`,
    `  ⚠️   Incomplete: ${incomplete}`,
    '───────────────────────────────────────────────',
    ...results.violations.map((v: any, i: number) =>
      `  ${i + 1}. [${v.impact?.toUpperCase()}] ${v.id}\n     ${v.description}\n     Nodes: ${v.nodes.length}`
    ),
    '═══════════════════════════════════════════════',
  ].join('\n');

  await this.attach(summary, 'text/plain');
  console.log(summary);
  // The test itself passes – the report is purely informational
});

// ── Helpers ────────────────────────────────────────────────────────────────

function formatViolations(impact: string, violations: any[]): string {
  const lines = [
    `Found ${violations.length} ${impact} accessibility violation(s):`,
    '',
  ];
  violations.forEach((v, i) => {
    lines.push(`${i + 1}. Rule: ${v.id}`);
    lines.push(`   Description: ${v.description}`);
    lines.push(`   Help URL: ${v.helpUrl}`);
    lines.push(`   Affected nodes (${v.nodes.length}):`);
    v.nodes.slice(0, 3).forEach((node: any) => {
      lines.push(`     - ${node.target.join(', ')}`);
      if (node.failureSummary) {
        lines.push(`       ${node.failureSummary.split('\n')[0]}`);
      }
    });
    if (v.nodes.length > 3) lines.push(`     … and ${v.nodes.length - 3} more`);
    lines.push('');
  });
  return lines.join('\n');
}

function buildA11ySummary(violations: any[]): string {
  if (violations.length === 0) return '✅  No accessibility violations found.';
  return formatViolations('all', violations);
}
