import { Page, expect } from '@playwright/test';

// Since the August restructure, "/" serves a marketing landing page and the
// swipe deck lives behind ?app=1. Keeping the entry point in one place means
// the next move only costs one line.
export const APP = '/?app=1';

export const deckTitle = (page: Page) => page.locator('.swipe-card-area h2').first();

// The October redesign replaced the round ♥ / ✕ buttons with labelled ones —
// Skip, Save, Like — under the card. Found by their accessible names, so the
// next restyle does not break the suite the way the last one did.
export const deckAction = (page: Page, name: 'Like' | 'Skip' | 'Save') =>
  page.getByRole('button', { name, exact: true }).first();

// Desktop and mobile are mirror images here: the header renders a "Log in"
// link and an in-app "Sign In" button, and hides whichever one does not belong
// to that viewport. Matching on visibility keeps one locator honest for both.
export const loginEntry = (page: Page) =>
  page
    .locator('a[href="/login"]:visible, button:visible')
    .filter({ hasText: /sign ?in|log ?in/i })
    .first();

// The app is a SPA: navigation resolves before the view has rendered, so
// reading innerText straight after goto() returns an empty string.
export async function waitForContent(page: Page, min = 50) {
  await expect
    .poll(async () => (await page.locator('body').innerText()).trim().length, { timeout: 15_000 })
    .toBeGreaterThan(min);
}
