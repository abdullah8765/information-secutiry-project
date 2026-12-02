import { expect, test } from '@playwright/test';

const routes = [
  '/', '/dashboard', '/keys', '/key-exchange', '/encryption', '/communication',
  '/signatures', '/files', '/visualization', '/benchmark', '/security-testing',
  '/learn', '/about', '/a-page-that-does-not-exist',
];

test('every route renders without browser errors and live API data loads', async ({ page }) => {
  const errors: string[] = [];
  const failures: string[] = [];
  const requests: string[] = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => { if (request.url().includes('/api/v1/')) failures.push(`${request.url()}: ${request.failure()?.errorText}`); });
  page.on('response', response => { if (response.url().includes('/api/v1/') && response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
  page.on('request', request => { if (request.url().includes('/api/v1/')) requests.push(request.url()); });

  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('h1').first()).toBeVisible();
    if (route === '/') await page.waitForTimeout(4500);
    if (route === '/dashboard') {
      await expect(page.getByText('Online', { exact: true })).toBeVisible();
      await expect(page.getByText('P-256', { exact: false }).first()).toBeVisible();
    }
    if (route === '/security-testing') await expect(page.getByText('Correct private key')).toBeVisible();
  }

  expect(requests.filter(url => url.endsWith('/health'))).toHaveLength(1);
  expect(requests.filter(url => url.endsWith('/keys/curves'))).toHaveLength(1);
  expect(requests.filter(url => url.endsWith('/security-testing/scenarios'))).toHaveLength(1);
  expect(failures).toEqual([]);
  expect(errors).toEqual([]);
});
