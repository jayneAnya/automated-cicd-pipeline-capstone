import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  // Five checks come from the API; the offline fallback has only four.
  await expect(page.getByRole('checkbox')).toHaveCount(5);
});

test('loads the expected build @smoke', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Release Checklist' })).toBeVisible();
  // The pipeline sets these, so a stale or misconfigured deployment fails here.
  if (process.env.EXPECTED_ENV) {
    await expect(page.getByTestId('environment')).toHaveText(process.env.EXPECTED_ENV);
  }
  if (process.env.EXPECTED_SHA) {
    await expect(page.getByTestId('commit')).toHaveText(process.env.EXPECTED_SHA.slice(0, 7));
  }
});

test('reports ready when every check is ticked', async ({ page }) => {
  for (const box of await page.getByRole('checkbox').all()) await box.check();
  await expect(page.getByRole('status')).toHaveText('Ready to ship');
});

test('keeps an added check after a reload', async ({ page }) => {
  await page.getByLabel('New check').fill('Changelog written');
  await page.getByRole('button', { name: 'Add' }).click();
  await page.reload();
  await expect(page.getByLabel('Changelog written', { exact: true })).toBeVisible();
});
