/**
 * testData.ts
 * ────────────
 * Centralised fixture data used across all tests.
 * Change values here and they'll propagate to every scenario.
 */

export const users = {
  valid: {
    email: 'testuser_auto@example.com',
    password: 'Test@1234',
    name: 'Test Auto User',
  },
  invalid: {
    email: 'notexist@nowhere.com',
    password: 'WrongPass999',
  },
  newUser: {
    name: 'New Playwright User',
    email: `playwright_${Date.now()}@testmail.com`,
    password: 'Playwright@2024',
    title: 'Mr',
    birth_date: '10',
    birth_month: 'October',
    birth_year: '1995',
    firstname: 'Playwright',
    lastname: 'Tester',
    company: 'QA Labs',
    address1: '123 Test Street',
    address2: 'Suite 4B',
    country: 'India',
    state: 'West Bengal',
    city: 'Kolkata',
    zipcode: '700001',
    mobile_number: '9876543210',
  },
};

export const products = {
  searchTermValid: 'Top',
  searchTermInvalid: 'XYZNOTEXIST999',
  firstProductIndex: 0,
  quantity: 3,
};

export const payment = {
  cardName: 'Test Card Holder',
  cardNumber: '4111111111111111',
  cvc: '123',
  expiryMonth: '12',
  expiryYear: '2026',
};

export const contactForm = {
  name: 'Automation Tester',
  email: 'autotest@playwright.com',
  subject: 'Automation Test Subject',
  message: 'This is an automated test message sent by Playwright Cucumber framework.',
};

export const subscription = {
  validEmail: `sub_${Date.now()}@testmail.com`,
  invalidEmail: 'not-an-email',
};

export const apiResponseCodes = {
  SUCCESS: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
};
