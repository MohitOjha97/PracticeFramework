import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../src/support/world';
import { ApiClient } from '../../src/support/apiClient';

// ─────────────────────────────────────────────────────────────────────────────
//  Performance Step Definitions
//
//  Techniques used:
//  ─────────────────────────────────────────────────────────────────────────
//  • window.performance.timing  – DOM events (TTFB, DOMContentLoaded, Load)
//  • PerformanceObserver         – Largest Contentful Paint (LCP)
//  • page.on('request')          – count all network requests
//  • Date.now() around API calls – measure HTTP response time
// ─────────────────────────────────────────────────────────────────────────────

// ── Steps ──────────────────────────────────────────────────────────────────

When('I collect performance metrics for the current page', async function (
  this: CustomWorld
) {
  // Wait for the page to be fully loaded before measuring
  await this.page.waitForLoadState('networkidle');

  const metrics = await this.page.evaluate(() => {
    const t = window.performance.timing;
    const navEntry = window.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

    return {
      // Time to First Byte: when the first byte of the response was received
      ttfb: t.responseStart - t.navigationStart,

      // DOM Content Loaded: HTML parsed, deferred scripts executed
      domContentLoaded: t.domContentLoadedEventEnd - t.navigationStart,

      // Full page load: all resources (images, CSS, JS) loaded
      loadTime: t.loadEventEnd - t.navigationStart,

      // First Contentful Paint (if available)
      fcp: (() => {
        const entries = window.performance.getEntriesByName('first-contentful-paint');
        return entries.length > 0 ? Math.round(entries[0].startTime) : null;
      })(),

      // DNS lookup time
      dnsTime: t.domainLookupEnd - t.domainLookupStart,

      // TCP connection time
      tcpTime: t.connectEnd - t.connectStart,

      // Server response time (TTFB - DNS - TCP)
      serverResponseTime: t.responseStart - t.requestStart,

      // Total transfer size (navigation entry)
      transferSize: navEntry?.transferSize ?? 0,
      encodedBodySize: navEntry?.encodedBodySize ?? 0,
    };
  });

  this.testData.performanceMetrics = metrics;

  // Log metrics to console for visibility
  console.log('\n📊  Performance Metrics:');
  console.log(`   TTFB:               ${metrics.ttfb}ms`);
  console.log(`   DOM Content Loaded: ${metrics.domContentLoaded}ms`);
  console.log(`   Full Page Load:     ${metrics.loadTime}ms`);
  if (metrics.fcp) console.log(`   First Paint (FCP):  ${metrics.fcp}ms`);
  console.log(`   DNS Lookup:         ${metrics.dnsTime}ms`);
  console.log(`   Server Response:    ${metrics.serverResponseTime}ms`);
  console.log(`   Transfer Size:      ${(metrics.transferSize / 1024).toFixed(1)}KB\n`);

  // Attach metrics as JSON to the Cucumber HTML report
  await this.attach(JSON.stringify(metrics, null, 2), 'application/json');
});

When('I count all network requests on the page', async function (this: CustomWorld) {
  // Navigate fresh and count every request made until networkidle
  const requests: string[] = [];

  this.page.on('request', req => requests.push(req.url()));

  await this.page.reload({ waitUntil: 'networkidle' });

  this.testData.networkRequestCount = requests.length;
  this.testData.networkRequestUrls  = requests;

  console.log(`\n🌐  Network requests: ${requests.length}`);

  // Summarise by resource type
  const byType: Record<string, number> = {};
  for (const url of requests) {
    const ext = url.split('.').pop()?.split('?')[0]?.toLowerCase() ?? 'other';
    const type = ['js','css','png','jpg','jpeg','gif','svg','woff','woff2','ico'].includes(ext)
      ? ext : (url.includes('/api/') ? 'api' : 'html/xhr');
    byType[type] = (byType[type] ?? 0) + 1;
  }
  console.log('   By type:', JSON.stringify(byType));
});

When('I measure the response time for GET {string}', async function (
  this: CustomWorld, endpoint: string
) {
  if (!this.apiContext) await this.initApiContext();
  const client = new ApiClient(this.apiContext);

  const start    = Date.now();
  const response = await client.get(endpoint);
  const elapsed  = Date.now() - start;

  this.testData.lastApiResponseTime     = elapsed;
  this.testData.lastApiResponseEndpoint = endpoint;
  this.testData.responseTimeMs          = elapsed; // also used by generic step

  console.log(`⏱️   ${endpoint} responded in ${elapsed}ms (HTTP ${response.status()})`);
});

Given('I have an API context', async function (this: CustomWorld) {
  if (!this.apiContext) await this.initApiContext();
});

// ── Assertions ─────────────────────────────────────────────────────────────

Then('the Time to First Byte should be under {int} ms', async function (
  this: CustomWorld, maxMs: number
) {
  const ttfb = this.testData.performanceMetrics?.ttfb;
  expect(ttfb, `TTFB not collected – run the metrics step first`).toBeDefined();
  expect(ttfb,
    `TTFB ${ttfb}ms exceeded threshold ${maxMs}ms`
  ).toBeLessThan(maxMs);
});

Then('the DOM Content Loaded time should be under {int} ms', async function (
  this: CustomWorld, maxMs: number
) {
  const dcl = this.testData.performanceMetrics?.domContentLoaded;
  expect(dcl, `DOMContentLoaded not collected`).toBeDefined();
  expect(dcl,
    `DOMContentLoaded ${dcl}ms exceeded threshold ${maxMs}ms`
  ).toBeLessThan(maxMs);
});

Then('the Full Page Load time should be under {int} ms', async function (
  this: CustomWorld, maxMs: number
) {
  const load = this.testData.performanceMetrics?.loadTime;
  expect(load, `Load time not collected`).toBeDefined();
  expect(load,
    `Full page load ${load}ms exceeded threshold ${maxMs}ms`
  ).toBeLessThan(maxMs);
});

Then('the total number of network requests should be under {int}', async function (
  this: CustomWorld, maxRequests: number
) {
  const count = this.testData.networkRequestCount;
  expect(count, `Network request count not collected`).toBeDefined();
  expect(count,
    `Page made ${count} network requests (threshold: ${maxRequests})`
  ).toBeLessThan(maxRequests);
});

Then('the API response time should be under {int} ms', async function (
  this: CustomWorld, maxMs: number
) {
  const elapsed  = this.testData.lastApiResponseTime;
  const endpoint = this.testData.lastApiResponseEndpoint;
  expect(elapsed, `API response time not measured`).toBeDefined();
  expect(elapsed,
    `${endpoint} took ${elapsed}ms (SLA: ${maxMs}ms)`
  ).toBeLessThan(maxMs);
});
