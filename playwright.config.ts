import { defineConfig, devices } from '@playwright/test';

const BASE_URL = process.env.BASE_URL ?? 'https://swipe-movie.app';

export default defineConfig({
  testDir: './tests',
  // The suite runs against the live site, so a failing test is more likely to be
  // a real regression than a flake — but network hiccups happen, hence one retry.
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }], ['github']]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    actionTimeout: 10_000,
  },

  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      use: {},
    },
    {
      name: 'desktop-chromium',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // The product is mobile-first and ships as an iOS app, so the phone
      // viewport is a first-class target rather than an afterthought.
      name: 'mobile-safari',
      testDir: './tests/e2e',
      use: { ...devices['iPhone 13'] },
    },
  ],
});
