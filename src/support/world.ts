import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, chromium, firefox, webkit, APIRequestContext, request } from 'playwright';
import { config } from '../../config/config';

/**
 * CustomWorld extends Cucumber's World class.
 * It holds Playwright browser, context, page, and API request context
 * so every step definition has access to them via `this`.
 */
export class CustomWorld extends World {
  // ── Browser Layer ─────────────────────────────────────────────
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;

  // ── API Layer ─────────────────────────────────────────────────
  apiContext!: APIRequestContext;
  apiResponse!: any;        // raw Playwright APIResponse
  apiResponseBody!: any;    // parsed JSON body
  apiResponseStatus!: number;

  // ── Shared Test Data ──────────────────────────────────────────
  testData: Record<string, any> = {};
  scenarioName: string = '';

  constructor(options: IWorldOptions) {
    super(options);
  }

  /**
   * Launches a Playwright browser and creates a context + page.
   * Called in the Before hook.
   */
  async openBrowser(): Promise<void> {
    const browserType = config.browser === 'firefox' ? firefox
      : config.browser === 'webkit' ? webkit
      : chromium;

    this.browser = await browserType.launch({
      headless: config.headless,
      slowMo: config.slowMo,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    this.context = await this.browser.newContext({
      viewport: config.viewport,
      baseURL: config.baseUrl,
      ignoreHTTPSErrors: true,
      // Record video for all tests (trimmed on pass, kept on fail)
      recordVideo: config.videoOnFailure ? { dir: 'reports/videos/' } : undefined,
      // Always record traces for debugging
      ...( { } ),
    });

    // Enable full tracing (screenshots + snapshots + sources)
    await this.context.tracing.start({ screenshots: true, snapshots: true, sources: true });

    this.page = await this.context.newPage();
    this.page.setDefaultTimeout(config.timeout);
  }

  /**
   * Creates a Playwright APIRequestContext for API testing.
   */
  async initApiContext(): Promise<void> {
    this.apiContext = await request.newContext({
      baseURL: config.apiBaseUrl,
      extraHTTPHeaders: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  }


  /**
   * Removes all route intercepts registered during the scenario.
   */
  async clearRoutes(): Promise<void> {
    if (this.page) await this.page.unrouteAll({ behavior: "ignoreErrors" } as any);
  }

  /**
   * Closes browser and API context. Called in the After hook.
   */
  async closeBrowser(): Promise<void> {
    if (this.context) {
      await this.context.tracing.stop({ path: `reports/traces/${this.scenarioName.replace(/\s+/g, '_')}.zip` });
      await this.context.close();
    }
    if (this.browser) await this.browser.close();
    if (this.apiContext) await this.apiContext.dispose();
  }
}

setWorldConstructor(CustomWorld);
