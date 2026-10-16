import type { Page } from '@playwright/test';
import { test, expect } from './test';
import { APP, deckAction } from './app';

const currentTitle = (page: Page) => page.locator('.swipe-card-area h2').first();

test.describe('Swiping through the deck', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(APP);
    await expect(currentTitle(page)).toBeVisible();
  });

  test('liking a card brings up the next one', async ({ page }) => {
    const before = await currentTitle(page).textContent();

    await deckAction(page, 'Like').click();

    await expect(currentTitle(page)).not.toHaveText(before ?? '', { timeout: 15_000 });
  });

  test('skipping a card brings up the next one', async ({ page }) => {
    const before = await currentTitle(page).textContent();

    await deckAction(page, 'Skip').click();

    await expect(currentTitle(page)).not.toHaveText(before ?? '', { timeout: 15_000 });
  });

  test('the deck keeps serving cards over several swipes', async ({ page }) => {
    const seen: string[] = [];

    for (let i = 0; i < 4; i++) {
      const title = (await currentTitle(page).textContent())?.trim() ?? '';
      expect(title, `card ${i + 1} should have a title`).not.toBe('');
      seen.push(title);

      await deckAction(page, 'Skip').click();
      await expect(currentTitle(page)).not.toHaveText(title, { timeout: 15_000 });
    }

    // The same film coming round again inside four swipes would mean the deck
    // is not advancing properly.
    expect(new Set(seen).size, `saw: ${seen.join(' → ')}`).toBe(seen.length);
  });
});
