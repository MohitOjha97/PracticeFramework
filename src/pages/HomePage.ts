import { Page, Locator } from 'playwright';
import { BasePage } from './BasePage';

/**
 * HomePage
 * ─────────
 * Covers: slider, featured products, categories sidebar, brands sidebar,
 * scroll-to-top button, subscription widget, nav bar.
 */
export class HomePage extends BasePage {
  // ── Navigation Bar ────────────────────────────────────────────
  readonly navHome: Locator;
  readonly navProducts: Locator;
  readonly navCart: Locator;
  readonly navLogin: Locator;
  readonly navTestCases: Locator;
  readonly navAPITesting: Locator;
  readonly navContactUs: Locator;
  readonly navLoggedInUser: Locator;
  readonly navLogout: Locator;
  readonly navDeleteAccount: Locator;

  // ── Hero Slider ───────────────────────────────────────────────
  readonly sliderSection: Locator;

  // ── Featured Products ─────────────────────────────────────────
  readonly featuredProductsHeader: Locator;
  readonly productCards: Locator;
  readonly addToCartButtons: Locator;
  readonly viewProductLinks: Locator;
  readonly continueShoppingBtn: Locator;
  readonly viewCartFromModal: Locator;

  // ── Categories Sidebar ────────────────────────────────────────
  readonly categoriesPanel: Locator;
  readonly womenCategory: Locator;
  readonly menCategory: Locator;
  readonly kidsCategory: Locator;

  // ── Brands Sidebar ────────────────────────────────────────────
  readonly brandsPanel: Locator;
  readonly brandLinks: Locator;

  // ── Subscription ─────────────────────────────────────────────
  readonly subscriptionHeader: Locator;
  readonly subscriptionInput: Locator;
  readonly subscriptionSubmit: Locator;
  readonly subscriptionSuccessAlert: Locator;

  // ── Scroll ────────────────────────────────────────────────────
  readonly scrollToTopBtn: Locator;

  constructor(page: Page) {
    super(page);

    // Nav
    this.navHome         = page.locator('a[href="/"]').first();
    this.navProducts     = page.locator('a[href="/products"]');
    this.navCart         = page.locator('a[href="/view_cart"]');
    this.navLogin        = page.locator('a[href="/login"]');
    this.navTestCases    = page.locator('a[href="/test_cases"]');
    this.navAPITesting   = page.locator('a[href="/api_list"]');
    this.navContactUs    = page.locator('a[href="/contact_us"]');
    this.navLoggedInUser = page.locator('a:has-text(" Logged in as")');
    this.navLogout       = page.locator('a[href="/logout"]');
    this.navDeleteAccount = page.locator('a[href="/delete_account"]');

    // Slider
    this.sliderSection   = page.locator('#slider');

    // Products
    this.featuredProductsHeader = page.locator('h2.title:has-text("Features Items")');
    this.productCards    = page.locator('.features_items .product-image-wrapper');
    this.addToCartButtons = page.locator('.features_items .add-to-cart');
    this.viewProductLinks = page.locator('.features_items a[href*="/product_details/"]');
    this.continueShoppingBtn = page.locator('button:has-text("Continue Shopping")');
    this.viewCartFromModal  = page.locator('a:has-text("View Cart")').first();

    // Categories
    this.categoriesPanel = page.locator('#accordian');
    this.womenCategory   = page.locator('a[href="#Women"]');
    this.menCategory     = page.locator('a[href="#Men"]');
    this.kidsCategory    = page.locator('a[href="#Kids"]');

    // Brands
    this.brandsPanel     = page.locator('.brands_products');
    this.brandLinks      = page.locator('.brands_products .brands-name li a');

    // Subscription
    this.subscriptionHeader     = page.locator('h2:has-text("Subscription")');
    this.subscriptionInput      = page.locator('#susbscribe_email');
    this.subscriptionSubmit     = page.locator('#subscribe');
    this.subscriptionSuccessAlert = page.locator('#success-subscribe');

    // Scroll
    this.scrollToTopBtn  = page.locator('#scrollUp');
  }

  // ── Page Actions ─────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.navigate('/');
  }

  async isLoaded(): Promise<boolean> {
    await this.page.waitForLoadState('domcontentloaded');
    return this.sliderSection.isVisible();
  }

  async addProductToCartByIndex(index: number): Promise<void> {
    const cards = this.productCards;
    const card = cards.nth(index);
    await card.hover();
    await card.locator('.add-to-cart').first().click();
  }

  async subscribeTo(email: string): Promise<void> {
    await this.scrollToElement(this.subscriptionInput);
    await this.fillField(this.subscriptionInput, email);
    await this.clickElement(this.subscriptionSubmit);
  }

  async clickWomenCategory(): Promise<void> {
    await this.clickElement(this.womenCategory);
  }

  async clickBrandByName(brand: string): Promise<void> {
    const link = this.page.locator(`.brands_products a:has-text("${brand}")`);
    await this.clickElement(link);
  }

  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  async scrollToTop(): Promise<void> {
    await this.scrollToElement(this.scrollToTopBtn);
    await this.clickElement(this.scrollToTopBtn);
  }
}
