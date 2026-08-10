import { test, expect } from '@playwright/test';

// App Store review rejected the first submission because the app demanded a
// login before showing anything. Guest mode was the fix, so these tests guard
// the behaviour that got the app approved.
test.describe('Guest mode', () => {
  test('a signed-out visitor can browse and swipe without being blocked', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();

    const title = page.locator('.swipe-card-area h2').first();
    await expect(title).toBeVisible();

    const before = await title.textContent();
    await page.locator('.action-circle', { hasText: '♥' }).click();

    // No auth wall should appear between the tap and the next card.
    await expect(title).not.toHaveText(before ?? '', { timeout: 15_000 });
    await expect(page.locator('[role="dialog"]')).toHaveCount(0);
  });

  test('sign-in is offered but never forced', async ({ page }) => {
    await page.goto('/');

    const signIn = page.getByRole('button', { name: /sign in/i });
    await expect(signIn).toBeVisible();
    await expect(signIn).toBeEnabled();

    // The card is reachable without ever touching that button.
    await expect(page.locator('.swipe-card-area')).toBeVisible();
  });
});
