import { test, expect } from '@playwright/test';
import { APP, deckTitle, loginEntry } from './app';

// App Store review rejected the first submission because the app demanded a
// login before showing anything. Guest mode was the fix, so these tests guard
// the behaviour that got the app approved.
test.describe('Guest mode', () => {
  test('a signed-out visitor can browse and swipe without being blocked', async ({ page }) => {
    await page.goto(APP);

    await expect(loginEntry(page)).toBeVisible();
    await expect(deckTitle(page)).toBeVisible();

    const before = await deckTitle(page).textContent();
    await page.locator('.action-circle', { hasText: '♥' }).click();

    // No auth wall should appear between the tap and the next card.
    await expect(deckTitle(page)).not.toHaveText(before ?? '', { timeout: 15_000 });
    await expect(page.locator('[role="dialog"]')).toHaveCount(0);
  });

  test('signing in is offered but never forced', async ({ page }) => {
    await page.goto(APP);

    await expect(loginEntry(page)).toBeVisible();
    await expect(loginEntry(page)).toBeEnabled();

    // The deck is reachable without ever following that link.
    await expect(page.locator('.swipe-card-area')).toBeVisible();
  });
});
