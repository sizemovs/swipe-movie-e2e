import { test, expect } from '@playwright/test';
import { APP, waitForContent } from './app';

// Signed out, the landing page and the swipe deck are open. Everything that
// touches a user's own data sends you to /login — the browser-side mirror of
// the API auth guards.
const guestOnlyRedirects = ['/collection', '/social', '/profile'];

test.describe('Routing for a signed-out visitor', () => {
  test('the landing page is served at the root', async ({ page }) => {
    await page.goto('/');
    expect(new URL(page.url()).pathname).toBe('/');

    // The root is marketing, not the deck — the deck moved behind ?app=1.
    await expect(page.locator('.swipe-card-area')).toHaveCount(0);
    await waitForContent(page, 200);
  });

  test('the swipe deck is served without authentication', async ({ page }) => {
    await page.goto(APP);
    await expect(page.locator('.swipe-card-area')).toBeVisible();
  });

  for (const path of guestOnlyRedirects) {
    test(`${path} redirects a guest to the login screen`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login$/);
    });
  }

  test('clicking a protected section in the nav also lands on login', async ({ page }) => {
    await page.goto(APP);
    await page.locator('a[href="/collection"]:visible').first().click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('the login screen offers a way in', async ({ page }) => {
    await page.goto('/login');
    await waitForContent(page, 20);

    const body = (await page.locator('body').innerText()).toLowerCase();
    expect(body.length).toBeGreaterThan(20);
    expect(body).toMatch(/sign in|log ?in|google|apple|continue/);
  });

  test('an unknown route does not leave a blank page', async ({ page }) => {
    await page.goto('/this-route-does-not-exist');
    const text = (await page.locator('body').innerText()).trim();
    expect(text.length, 'a 404 should still render something for the user').toBeGreaterThan(0);
  });
});
