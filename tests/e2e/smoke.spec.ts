import { test, expect } from './test';
import { APP, deckAction } from './app';

test.describe('Swipe deck — first paint', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(APP);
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

  test('the deck actions are available', async ({ page }) => {
    for (const name of ['Skip', 'Save', 'Like'] as const) {
      await expect(deckAction(page, name)).toBeVisible();
    }
  });

  test('the content-type tabs are present', async ({ page }) => {
    for (const label of ['Movies', 'Series', 'Shorts']) {
      // A tablist since the redesign — Movies, Series and Shorts are tabs, not buttons.
      await expect(page.getByRole('tab', { name: new RegExp(label) })).toBeVisible();
    }
  });

  // Firebase telemetry is unreachable from the CI runners and from any client
  // running a tracker blocker, and WebKit reports those blocked requests as a
  // bare "TypeError: Load failed". None of it affects the product — the deck
  // still loads and swipes on the same run. Only third-party telemetry is
  // filtered, so an error from the application itself still fails the test.
  const THIRD_PARTY_TELEMETRY = [
    /firebaseinstallations\.googleapis\.com/,
    /^fetchBatch error: AxiosError: Network Error$/,
    /^TypeError: Load failed$/,
  ];

  test('no console errors from the application itself', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() !== 'error') return;
      const text = msg.text();
      if (THIRD_PARTY_TELEMETRY.some((pattern) => pattern.test(text))) return;
      errors.push(text);
    });

    await page.goto(APP, { waitUntil: 'networkidle' });
    expect(errors, `unexpected console errors:\n${errors.join('\n')}`).toHaveLength(0);
  });
});
