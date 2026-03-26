import { APIRequestContext, APIResponse } from 'playwright';
import { config } from '../../config/config';

/**
 * ApiClient
 * ──────────
 * Wraps Playwright's APIRequestContext with helper methods and response validation.
 * All 14 API endpoints of automationexercise.com are mapped here.
 */
export class ApiClient {
  private ctx: APIRequestContext;

  constructor(context: APIRequestContext) {
    this.ctx = context;
  }

  // ── Raw Helpers ────────────────────────────────────────────────────────────

  async get(path: string, params?: Record<string, string>): Promise<APIResponse> {
    return this.ctx.get(`${config.apiBaseUrl}${path}`, { params });
  }

  async post(path: string, form: Record<string, string>): Promise<APIResponse> {
    return this.ctx.post(`${config.apiBaseUrl}${path}`, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      form,
    });
  }

  async put(path: string, form: Record<string, string>): Promise<APIResponse> {
    return this.ctx.put(`${config.apiBaseUrl}${path}`, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      form,
    });
  }

  async delete(path: string, form: Record<string, string>): Promise<APIResponse> {
    return this.ctx.delete(`${config.apiBaseUrl}${path}`, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      form,
    });
  }

  // ── Products API ──────────────────────────────────────────────────────────

  /** GET /productsList – returns all products */
  async getAllProducts(): Promise<APIResponse> {
    return this.get('/productsList');
  }

  /** POST /productsList – should return 405 (method not allowed) */
  async postToProductsList(): Promise<APIResponse> {
    return this.post('/productsList', {});
  }

  /** GET /brandsList – returns all brands */
  async getAllBrands(): Promise<APIResponse> {
    return this.get('/brandsList');
  }

  /** PUT /brandsList – should return 405 */
  async putToBrandsList(): Promise<APIResponse> {
    return this.put('/brandsList', {});
  }

  /** POST /searchProduct – search by product_name */
  async searchProduct(productName: string): Promise<APIResponse> {
    return this.post('/searchProduct', { product_name: productName });
  }

  /** POST /searchProduct without product_name – should return 400 */
  async searchProductWithoutParam(): Promise<APIResponse> {
    return this.post('/searchProduct', {});
  }

  // ── Auth / Account API ────────────────────────────────────────────────────

  /** POST /verifyLogin – verify credentials */
  async verifyLogin(email: string, password: string): Promise<APIResponse> {
    return this.post('/verifyLogin', { email, password });
  }

  /** POST /verifyLogin without password – should return 400 */
  async verifyLoginWithoutPassword(email: string): Promise<APIResponse> {
    return this.post('/verifyLogin', { email });
  }

  /** DELETE /verifyLogin – should return 405 */
  async deleteVerifyLogin(): Promise<APIResponse> {
    return this.delete('/verifyLogin', {});
  }

  /** POST /createAccount – register a new user */
  async createAccount(user: {
    name: string; email: string; password: string;
    title?: string; birth_date?: string; birth_month?: string; birth_year?: string;
    firstname?: string; lastname?: string; company?: string;
    address1?: string; address2?: string; country?: string;
    zipcode?: string; state?: string; city?: string; mobile_number?: string;
  }): Promise<APIResponse> {
    return this.post('/createAccount', user as Record<string, string>);
  }

  /** PUT /updateAccount – update user account */
  async updateAccount(user: {
    name: string; email: string; password: string;
    title?: string; birth_date?: string; birth_month?: string; birth_year?: string;
    firstname?: string; lastname?: string; company?: string;
    address1?: string; address2?: string; country?: string;
    zipcode?: string; state?: string; city?: string; mobile_number?: string;
  }): Promise<APIResponse> {
    return this.put('/updateAccount', user as Record<string, string>);
  }

  /** GET /getUserDetailByEmail */
  async getUserByEmail(email: string): Promise<APIResponse> {
    return this.get('/getUserDetailByEmail', { email });
  }

  /** DELETE /deleteAccount */
  async deleteAccount(email: string, password: string): Promise<APIResponse> {
    return this.delete('/deleteAccount', { email, password });
  }

  // ── Response Utilities ────────────────────────────────────────────────────

  async parseJson(response: APIResponse): Promise<any> {
    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch {
      return { raw: text };
    }
  }

  async expectStatus(response: APIResponse, expectedStatus: number): Promise<void> {
    const actual = response.status();
    if (actual !== expectedStatus) {
      throw new Error(`Expected HTTP ${expectedStatus} but got ${actual}\nURL: ${response.url()}`);
    }
  }

  async expectResponseCode(body: any, expectedCode: number): Promise<void> {
    const actual = body?.responseCode;
    if (actual !== expectedCode) {
      throw new Error(`Expected responseCode ${expectedCode} but got ${actual}\nBody: ${JSON.stringify(body)}`);
    }
  }
}
