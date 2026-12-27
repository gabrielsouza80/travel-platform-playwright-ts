import { defineConfig, devices } from '@playwright/test';
import { site } from './support/site';

export default defineConfig({
  testDir: './tests',

  /* Set timeout */
  timeout: 90_000,


  // Production site: keep traffic predictable and avoid duplicate retries.
  retries: 0,

  // Default Settings
  fullyParallel: false,
  workers: 1,
  use: {
    headless: true,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,

    // Screenshots and videos
    screenshot: 'only-on-failure',
    video: 'off',

    // Trace for debugging
    trace: 'retain-on-failure',

    // Base URL
    baseURL: site.baseURL,

    // Specific timeouts
    actionTimeout: 90_000,
    navigationTimeout: 90_000,
  },

  // Browsers
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: /.*\.mobile\.spec\.ts/,
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testIgnore: /.*\.mobile\.spec\.ts/,
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      testIgnore: /.*\.mobile\.spec\.ts/,
    },
    {
      name: 'Mobile Chrome',
      use: { 
        ...devices['Pixel 5'],
        viewport: { width: 375, height: 812 },
      },
      testMatch: /.*\.mobile\.spec\.ts$/,
    },
    {
      name: 'Mobile Safari',
      use: { 
        ...devices['iPhone 12'],
        viewport: { width: 375, height: 812 },
      },
      testMatch: /.*\.mobile\.spec\.ts$/,
    },
  ],

  // Reports
  reporter: [
    ['list'],
    ['allure-playwright'],
    ['junit', { outputFile: 'test-results/results.xml' }],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],

  outputDir: 'test-results/',
});
