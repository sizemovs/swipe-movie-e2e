import { test as base, expect } from '@playwright/test';

// The suite runs against production every day, and Playwright's clicks are
// real input events — so the site's "only count people" check let it through,
// and for weeks it was the most active "user" in Google Analytics: five app
// opens and ten swipes a day, from a desktop Chrome and an iPhone that never
// existed. When the suite broke, the site looked as if its users had left.
//
// Every analytics endpoint is answered here with an empty 204 instead of being
// reached. Not aborted: a blocked script request is a console error, and the
// console-error check would then fail on the tests' own doing.
//
// Cloudflare's beacon script (static.cloudflareinsights.com) is left alone:
// Cloudflare injects it with an `integrity` hash, so an empty stand-in fails
// the check and Chromium logs an error — which is what broke the first CI run
// of this fixture. The script itself sends nothing; stubbing the address it
// reports to (cloudflareinsights.com) is what keeps the run out of the numbers.
const ANALYTICS = [
  /^https:\/\/www\.googletagmanager\.com\//,
  /^https:\/\/([a-z0-9-]+\.)*google-analytics\.com\//,
  /^https:\/\/([a-z0-9-]+\.)*analytics\.google\.com\//,
  /^https:\/\/cloudflareinsights\.com\//,
];

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(
      url => ANALYTICS.some(pattern => pattern.test(url.href)),
      route => route.fulfill({ status: 204, body: '' }),
    );
    await use(page);
  },
});

export { expect };
