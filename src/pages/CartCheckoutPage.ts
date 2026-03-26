import { Page, Locator } from 'playwright';
import { BasePage } from './BasePage';

// ════════════════════════════════════════════════════════════════
//  CartPage
// ════════════════════════════════════════════════════════════════
export class CartPage extends BasePage {
  readonly cartTable: Locator;
  readonly cartRows: Locator;
  readonly cartProductNames: Locator;
  readonly cartProductPrices: Locator;
  readonly cartProductQuantities: Locator;
  readonly cartProductTotals: Locator;
  readonly deleteItemBtns: Locator;
  readonly proceedToCheckoutBtn: Locator;
  readonly emptyCartMsg: Locator;

  // ── Modal (for guest checkout) ────────────────────────────────
  readonly checkoutModal: Locator;
  readonly registerLoginLink: Locator;

  constructor(page: Page) {
    super(page);

    this.cartTable          = page.locator('#cart_info_table');
    this.cartRows           = page.locator('tbody tr');
    this.cartProductNames   = page.locator('.cart_description h4 a');
    this.cartProductPrices  = page.locator('.cart_price p');
    this.cartProductQuantities = page.locator('.cart_quantity button');
    this.cartProductTotals  = page.locator('.cart_total_price');
    this.deleteItemBtns     = page.locator('.cart_quantity_delete');
    this.proceedToCheckoutBtn = page.locator('.check_out');
    this.emptyCartMsg       = page.locator('#empty_cart');
    this.checkoutModal      = page.locator('#checkoutModal');
    this.registerLoginLink  = page.locator('u:has-text("Register / Login")');
  }

  async goto(): Promise<void> {
    await this.navigate('/view_cart');
  }

  async getCartItemCount(): Promise<number> {
    return this.cartRows.count();
  }

  async removeItemByIndex(index: number): Promise<void> {
    await this.deleteItemBtns.nth(index).click();
    await this.page.waitForLoadState('networkidle');
  }

  async proceedToCheckout(): Promise<void> {
    await this.clickElement(this.proceedToCheckoutBtn);
  }
}

// ════════════════════════════════════════════════════════════════
//  CheckoutPage
// ════════════════════════════════════════════════════════════════
export class CheckoutPage extends BasePage {
  readonly deliveryAddressSection: Locator;
  readonly billingAddressSection: Locator;
  readonly orderProductRows: Locator;
  readonly orderTotalPrice: Locator;
  readonly orderCommentBox: Locator;
  readonly placeOrderBtn: Locator;

  // ── Payment ───────────────────────────────────────────────────
  readonly cardNameInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cvcInput: Locator;
  readonly expiryMonthInput: Locator;
  readonly expiryYearInput: Locator;
  readonly payAndConfirmBtn: Locator;
  readonly orderSuccessMsg: Locator;
  readonly orderSuccessHeader: Locator;
  readonly downloadInvoiceBtn: Locator;
  readonly continueBtn: Locator;

  constructor(page: Page) {
    super(page);

    this.deliveryAddressSection = page.locator('#address_delivery');
    this.billingAddressSection  = page.locator('#address_invoice');
    this.orderProductRows       = page.locator('#cart_info tbody tr');
    this.orderTotalPrice        = page.locator('.cart_total_price').last();
    this.orderCommentBox        = page.locator('textarea[name="message"]');
    this.placeOrderBtn          = page.locator('a:has-text("Place Order")');

    // Payment
    this.cardNameInput     = page.locator('input[data-qa="name-on-card"]');
    this.cardNumberInput   = page.locator('input[data-qa="card-number"]');
    this.cvcInput          = page.locator('input[data-qa="cvc"]');
    this.expiryMonthInput  = page.locator('input[data-qa="expiry-month"]');
    this.expiryYearInput   = page.locator('input[data-qa="expiry-year"]');
    this.payAndConfirmBtn  = page.locator('button[data-qa="pay-button"]');
    this.orderSuccessMsg   = page.locator('p:has-text("Congratulations!")');
    this.orderSuccessHeader = page.locator('h2[data-qa="order-placed"]');
    this.downloadInvoiceBtn = page.locator('a:has-text("Download Invoice")');
    this.continueBtn        = page.locator('a[data-qa="continue-button"]');
  }

  async fillPaymentDetails(card: {
    name: string; number: string; cvc: string; month: string; year: string;
  }): Promise<void> {
    await this.fillField(this.cardNameInput, card.name);
    await this.fillField(this.cardNumberInput, card.number);
    await this.fillField(this.cvcInput, card.cvc);
    await this.fillField(this.expiryMonthInput, card.month);
    await this.fillField(this.expiryYearInput, card.year);
  }

  async placeOrder(comment = 'Automated test order'): Promise<void> {
    await this.fillField(this.orderCommentBox, comment);
    await this.clickElement(this.placeOrderBtn);
  }
}
