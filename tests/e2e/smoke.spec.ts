import { test, expect } from '@playwright/test';

test.describe('Home — first paint', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('the page loads and identifies itself', async ({ page }) => {
    await expect(page).toHaveTitle(/SwipeMovie/i);
  });

  test('a movie card is rendered with a title', async ({ page }) => {
    const card = page.locator('.swipe-card-area');
    await expect(card).toBeVisible();

    const title = card.locator('h2').first();
    await expect(title).toBeVisible();
    await expect(title).not.toHaveText('');
  });

  test('the card shows a poster image that has actually loaded', async ({ page }) => {
    const poster = page.locator('.swipe-card-area img').first();
    await expect(poster).toBeVisible();

    // A broken src still renders an <img>, so check the decoded dimensions.
    await expect
      .poll(() => poster.evaluate((img: HTMLImageElement) => img.naturalWidth), { timeout: 15_000 })
      .toBeGreaterThan(0);
  });

  test('both swipe actions are available', async ({ page }) => {
    await expect(page.locator('.action-circle', { hasText: '♥' })).toBeVisible();
    await expect(page.locator('.action-circle', { hasText: '✕' })).toBeVisible();
  });

  test('the content-type tabs are present', async ({ page }) => {
    for (const label of ['Movies', 'Series', 'Shorts']) {
      await expect(page.getByRole('button', { name: new RegExp(label) })).toBeVisible();
    }
  });

  // Known issue: WebKit intermittently logs a bare "TypeError: Load failed" on
  // load. It does not correspond to any failed request or 4xx/5xx response —
  // verified by listening on `requestfailed` and `response` across repeated runs —
  // and the UI renders correctly regardless. Allow-listed so that it does not
  // hide a genuine new error appearing here.
  const KNOWN_CONSOLE_NOISE = [/^TypeError: Load failed$/];

  test('no unexpected console errors on load', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() !== 'error') return;
      const text = msg.text();
      if (KNOWN_CONSOLE_NOISE.some((pattern) => pattern.test(text))) return;
      errors.push(text);
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    expect(errors, `unexpected console errors:\n${errors.join('\n')}`).toHaveLength(0);
  });
});
