import { test, expect } from '@playwright/test';
import { APP, waitForContent } from './app';

// The August restructure turned "/" into a marketing page built around
// shareable collections. It is now the first thing a visitor sees, so it gets
// the same coverage the deck has.
test.describe('Landing page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('the hero and the collection sections render', async ({ page }) => {
    await expect(page).toHaveTitle(/SwipeMovie/i);
    await expect(page.getByRole('heading', { name: /collections picked for you/i })).toBeVisible();
    await expect(page.locator('.collection-card').first()).toBeVisible();
  });

  test('collection links resolve rather than 404', async ({ page }) => {
    const first = page.locator('a.collection-card').first();
    const href = await first.getAttribute('href');
    expect(href).toMatch(/^\/c\//);

    const response = await page.goto(href!);
    expect(response?.status()).toBeLessThan(400);
    await waitForContent(page);
  });

  test('the landing page routes into the app', async ({ page }) => {
    await page.locator(`a[href^="${APP}"]:visible`).first().click();
    await expect(page).toHaveURL(/app=1/);
    await expect(page.locator('.swipe-card-area')).toBeVisible();
  });

  test('the demo deck on the landing page renders', async ({ page }) => {
    await expect(page.locator('.demo-deck')).toBeVisible();
    await expect(page.locator('.demo-card').first()).toBeVisible();
  });
});
