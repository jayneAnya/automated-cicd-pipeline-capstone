import { defineConfig, devices } from '@playwright/test';

// With BASE_URL set the tests run against that deployment; otherwise against the local server and dist/.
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
    : { command: 'npm start', env: { PORT: '4173' }, url: 'http://localhost:4173/healthz', reuseExistingServer: !process.env.CI },
});
