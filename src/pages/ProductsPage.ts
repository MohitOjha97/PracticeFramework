import { Page, Locator } from 'playwright';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly searchInput: Locator;
  readonly searchBtn: Locator;
  readonly searchedProductsHeader: Locator;
  readonly productList: Locator;
  readonly productCards: Locator;
  readonly viewProductBtns: Locator;
  readonly addToCartBtns: Locator;
  readonly continueShoppingBtn: Locator;
  readonly viewCartBtn: Locator;
  readonly allProductsHeader: Locator;

  // ── Product Detail ────────────────────────────────────────────
  readonly productName: Locator;
  readonly productCategory: Locator;
  readonly productPrice: Locator;
  readonly productAvailability: Locator;
  readonly productCondition: Locator;
  readonly productBrand: Locator;
  readonly quantityInput: Locator;
  readonly addToCartDetailBtn: Locator;
  readonly productReviewForm: Locator;
  readonly reviewName: Locator;
  readonly reviewEmail: Locator;
  readonly reviewText: Locator;
  readonly reviewSubmitBtn: Locator;
  readonly reviewSuccessMsg: Locator;

  constructor(page: Page) {
    super(page);

    this.searchInput     = page.locator('#search_product');
    this.searchBtn       = page.locator('#submit_search');
    this.searchedProductsHeader = page.locator('h2:has-text("Searched Products")');
    this.productList     = page.locator('.features_items');
    this.productCards    = page.locator('.productinfo');
    this.viewProductBtns = page.locator('a[href*="/product_details/"]');
    this.addToCartBtns   = page.locator('.add-to-cart');
    this.continueShoppingBtn = page.locator('button:has-text("Continue Shopping")');
    this.viewCartBtn         = page.locator('a:has-text("View Cart")').first();
    this.allProductsHeader   = page.locator('h2:has-text("All Products")');

    // Detail
    this.productName       = page.locator('.product-information h2');
    this.productCategory   = page.locator('.product-information p:has-text("Category")');
    this.productPrice      = page.locator('.product-information span span');
    this.productAvailability = page.locator('.product-information p:has-text("Availability")');
    this.productCondition  = page.locator('.product-information p:has-text("Condition")');
    this.productBrand      = page.locator('.product-information p:has-text("Brand")');
    this.quantityInput     = page.locator('#quantity');
    this.addToCartDetailBtn = page.locator('button:has-text("Add to cart")');
    this.productReviewForm = page.locator('#review-form');
    this.reviewName        = page.locator('#name');
    this.reviewEmail       = page.locator('#email');
    this.reviewText        = page.locator('#review');
    this.reviewSubmitBtn   = page.locator('#button-review');
    this.reviewSuccessMsg  = page.locator('.alert-success span');
  }

  async goto(): Promise<void> {
    await this.navigate('/products');
  }

  async searchProduct(term: string): Promise<void> {
    await this.fillField(this.searchInput, term);
    await this.clickElement(this.searchBtn);
  }

  async viewProductByIndex(index: number): Promise<void> {
    await this.viewProductBtns.nth(index).click();
  }

  async setQuantity(qty: number): Promise<void> {
    await this.fillField(this.quantityInput, String(qty));
  }

  async submitReview(name: string, email: string, review: string): Promise<void> {
    await this.fillField(this.reviewName, name);
    await this.fillField(this.reviewEmail, email);
    await this.fillField(this.reviewText, review);
    await this.clickElement(this.reviewSubmitBtn);
  }
}
