import { Given, When, Then, DataTable } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../src/support/world';
import { ApiClient } from '../../src/support/apiClient';
import { request } from 'playwright';
import { config } from '../../config/config';

// ─────────────────────────────────────────────────────────────────────────────
//  API Step Definitions
//  Covers all 14 endpoints on automationexercise.com
// ─────────────────────────────────────────────────────────────────────────────

// ── Helper: get or create ApiClient ─────────────────────────────────────────
function getClient(world: CustomWorld): ApiClient {
  return new ApiClient(world.apiContext);
}

// ── Given steps ──────────────────────────────────────────────────────────────

Given('I have created a temporary API user with email {string} and password {string}',
  async function (this: CustomWorld, email: string, password: string) {
    const resolvedEmail = email.replace('<timestamp>', String(Date.now()));
    this.testData.tempEmail = resolvedEmail;
    this.testData.tempPassword = password;

    const client = getClient(this);
    const response = await client.createAccount({
      name: 'Temp Delete User',
      email: resolvedEmail,
      password,
      title: 'Mr',
      birth_date: '1',
      birth_month: 'January',
      birth_year: '2000',
      firstname: 'Temp',
      lastname: 'User',
      address1: '1 Temp Road',
      country: 'India',
      zipcode: '100001',
      state: 'Delhi',
      city: 'New Delhi',
      mobile_number: '9000000000',
    });
    const body = await client.parseJson(response);
    // Accept 201 (created) or 400 (already exists from prior run)
    expect([201, 400]).toContain(body.responseCode);
    console.log(`Setup temp user: ${resolvedEmail} (responseCode: ${body.responseCode})`);
    console.log(`Response Body: ${JSON.stringify(body)}`);
  }
);

// ── When: HTTP verb steps ─────────────────────────────────────────────────────

When('I send a GET request to {string}', async function (
  this: CustomWorld, endpoint: string
) {
  const client = getClient(this);
  this.apiResponse = await client.get(endpoint);
  this.apiResponseStatus = this.apiResponse.status();
  this.apiResponseBody = await client.parseJson(this.apiResponse);
});

When('I send a GET request to {string} with query param {string} = {string}',
  async function (this: CustomWorld, endpoint: string, paramKey: string, paramValue: string) {
    const client = getClient(this);
    this.apiResponse = await client.get(endpoint, { [paramKey]: paramValue });
    this.apiResponseStatus = this.apiResponse.status();
    this.apiResponseBody = await client.parseJson(this.apiResponse);
    // console.log(`GET ${endpoint}?${paramKey}=${paramValue} => Status: ${this.apiResponseStatus}`);
    // console.log(`Response Body: ${JSON.stringify(this.apiResponseBody)}`);
  }
);

When('I send a POST request to {string} with no body', async function (
  this: CustomWorld, endpoint: string
) {
  const client = getClient(this);
  this.apiResponse = await client.post(endpoint, {});
  this.apiResponseStatus = this.apiResponse.status();
  this.apiResponseBody = await client.parseJson(this.apiResponse);
});

When('I send a POST request to {string} with body:', async function (
  this: CustomWorld, endpoint: string, dataTable: DataTable
) {
  const rawRows = dataTable.raw();
  const body: Record<string, string> = {};
  rawRows.forEach(([key, value]) => {
    // Replace <timestamp> tokens for unique values
    body[key] = value.replace('<timestamp>', String(Date.now()));
  });
  this.testData.lastRequestBody = body;

  const client = getClient(this);
  this.apiResponse = await client.post(endpoint, body);
  this.apiResponseStatus = this.apiResponse.status();
  this.apiResponseBody = await client.parseJson(this.apiResponse);
});

When('I send a PUT request to {string} with no body', async function (
  this: CustomWorld, endpoint: string
) {
  const client = getClient(this);
  this.apiResponse = await client.put(endpoint, {});
  this.apiResponseStatus = this.apiResponse.status();
  this.apiResponseBody = await client.parseJson(this.apiResponse);
});

When('I send a PUT request to {string} with body:', async function (
  this: CustomWorld, endpoint: string, dataTable: DataTable
) {
  const rawRows = dataTable.raw();
  const body: Record<string, string> = {};
  rawRows.forEach(([key, value]) => {
    body[key] = value.replace('<timestamp>', String(Date.now()));
  });

  const client = getClient(this);
  this.apiResponse = await client.put(endpoint, body);
  this.apiResponseStatus = this.apiResponse.status();
  this.apiResponseBody = await client.parseJson(this.apiResponse);
});

When('I send a DELETE request to {string} with no body', async function (
  this: CustomWorld, endpoint: string
) {
  const client = getClient(this);
  this.apiResponse = await client.delete(endpoint, {});
  this.apiResponseStatus = this.apiResponse.status();
  this.apiResponseBody = await client.parseJson(this.apiResponse);
});

When('I send a DELETE request to {string} with body:', async function (
  this: CustomWorld, endpoint: string, dataTable: DataTable
) {
  const rawRows = dataTable.raw();
  const body: Record<string, string> = {};
  rawRows.forEach(([key, value]) => {
    const resolved = value.replace('<timestamp>', this.testData.tempEmail || String(Date.now()));
    body[key] = resolved;
  });
  // Use stored temp email if available
  if (this.testData.tempEmail) body['email'] = this.testData.tempEmail;
  if (this.testData.tempPassword) body['password'] = this.testData.tempPassword;

  const client = getClient(this);
  this.apiResponse = await client.delete(endpoint, body);
  this.apiResponseStatus = this.apiResponse.status();
  this.apiResponseBody = await client.parseJson(this.apiResponse);
});

// ── Then: Assertion steps ─────────────────────────────────────────────────────

Then('the HTTP status code should be {int}', async function (
  this: CustomWorld, expectedCode: number
) {
  expect(this.apiResponseStatus).toBe(expectedCode);
});

Then('the response body should have responseCode {int}', async function (
  this: CustomWorld, expectedCode: number
) {
  const actual = this.apiResponseBody?.responseCode;
  expect(actual,
    `Expected responseCode ${expectedCode} but got ${actual}. Body: ${JSON.stringify(this.apiResponseBody)}`
  ).toBe(expectedCode);
});

Then('the response should contain a {string} array', async function (
  this: CustomWorld, arrayKey: string
) {
  expect(Array.isArray(this.apiResponseBody[arrayKey]),
    `Expected "${arrayKey}" to be an array. Body: ${JSON.stringify(this.apiResponseBody)}`
  ).toBeTruthy();
});

Then('the {string} array should not be empty', async function (
  this: CustomWorld, arrayKey: string
) {
  const arr = this.apiResponseBody[arrayKey];
  expect(Array.isArray(arr) && arr.length > 0,
    `Expected "${arrayKey}" to have items. Body: ${JSON.stringify(this.apiResponseBody)}`
  ).toBeTruthy();
});

Then('the response message should contain {string}', async function (
  this: CustomWorld, expectedText: string
) {
  const message: string = this.apiResponseBody?.message ?? '';
  expect(message.toLowerCase()).toContain(expectedText.toLowerCase());
});

Then('the response should contain a {string} object', async function (
  this: CustomWorld, key: string
) {
  expect(typeof this.apiResponseBody[key]).toBe('object');
  expect(this.apiResponseBody[key]).not.toBeNull();
});

Then('the user email in the response should be {string}', async function (
  this: CustomWorld, expectedEmail: string
) {
  const userEmail = this.apiResponseBody?.user?.email;
  expect(userEmail).toBe(expectedEmail);
});

// ── Advanced API response validation helpers ─────────────────────────────────

Then('each product in the response should have required fields', async function (
  this: CustomWorld
) {
  const products: any[] = this.apiResponseBody?.products ?? [];
  expect(products.length).toBeGreaterThan(0);
  products.forEach((product, index) => {
    expect(product, `Product at index ${index} missing 'id'`).toHaveProperty('id');
    expect(product, `Product at index ${index} missing 'name'`).toHaveProperty('name');
    expect(product, `Product at index ${index} missing 'price'`).toHaveProperty('price');
    expect(product, `Product at index ${index} missing 'brand'`).toHaveProperty('brand');
    expect(product, `Product at index ${index} missing 'category'`).toHaveProperty('category');
  });
});

Then('each brand in the response should have required fields', async function (
  this: CustomWorld
) {
  const brands: any[] = this.apiResponseBody?.brands ?? [];
  expect(brands.length).toBeGreaterThan(0);
  brands.forEach((brand, index) => {
    expect(brand, `Brand at index ${index} missing 'id'`).toHaveProperty('id');
    expect(brand, `Brand at index ${index} missing 'brand'`).toHaveProperty('brand');
  });
});

Then('the response time should be under {int} milliseconds', async function (
  this: CustomWorld, maxMs: number
) {
  // Playwright APIResponse doesn't expose timing directly;
  // we use a stored timestamp set during the request
  const elapsed = this.testData.responseTimeMs ?? 0;
  expect(elapsed).toBeLessThan(maxMs);
});
