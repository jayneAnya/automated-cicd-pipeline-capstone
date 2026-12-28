import { defineConfig, devices } from '@playwright/test';

// With BASE_URL set the tests run against that deployment; otherwise against a local preview of dist/.
const baseURL = process.env.BASE_URL;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: baseURL || 'http://localhost:4173', trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: baseURL
    ? undefined
    : { command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
});
