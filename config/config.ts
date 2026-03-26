import * as dotenv from 'dotenv';
dotenv.config();

export const config = {
  baseUrl: process.env.BASE_URL || 'https://automationexercise.com',
  apiBaseUrl: process.env.API_BASE_URL || 'https://automationexercise.com/api',

  browser: (process.env.BROWSER as 'chromium' | 'firefox' | 'webkit') || 'chromium',
  headless: process.env.HEADLESS !== 'false',
  slowMo: parseInt(process.env.SLOW_MO || '0'),
  timeout: parseInt(process.env.TIMEOUT || '30000'),

  viewport: {
    width: parseInt(process.env.VIEWPORT_WIDTH || '1280'),
    height: parseInt(process.env.VIEWPORT_HEIGHT || '720'),
  },

  testUser: {
    email: process.env.TEST_EMAIL || 'testuser_auto@example.com',
    password: process.env.TEST_PASSWORD || 'Test@1234',
    name: process.env.TEST_USERNAME || 'TestUser_Auto',
  },

  screenshotOnFailure: process.env.SCREENSHOT_ON_FAILURE !== 'false',
  videoOnFailure: process.env.VIDEO_ON_FAILURE !== 'false',
};
