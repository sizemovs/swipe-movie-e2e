# swipe-movie-e2e

[![tests](https://github.com/sizemovs/swipe-movie-e2e/actions/workflows/tests.yml/badge.svg)](https://github.com/sizemovs/swipe-movie-e2e/actions/workflows/tests.yml)

End-to-end and API tests for **[swipe-movie.app](https://swipe-movie.app)** — a movie discovery app I designed, built and shipped to the App Store on my own.

The suite runs against production on every push and once a night, so it works as
contract and uptime monitoring rather than only as a pre-merge gate.

```bash
npm ci
npx playwright install chromium webkit
npm test              # everything
npm run test:api      # API only — no browsers needed
npm run test:e2e      # browser tests
```

## What is covered

**API contract** — `tests/api`, no browser required, runs in seconds.

| Area | Checks |
|---|---|
| Health | `/api/health` responds `ok` with a timestamp under a minute old, so a cached reply cannot pass for a live service |
| Feed | every card carries the fields the UI renders; poster URLs are fetched and confirmed to return an image |
| Contract | one request returns exactly one deck batch of 4 cards; unknown query parameters are ignored instead of breaking the feed |
| Auth guards | five mutating endpoints — follow, unfollow, collection groups, filters, comments — are each rejected with `401` without a token, and a forged bearer token is rejected too |
| Public pages | `/privacy` and `/terms` return real HTML |

**Browser** — `tests/e2e`, run twice: desktop Chromium and an iPhone 13 WebKit
profile, since the product ships as an iOS app and the phone viewport is a
first-class target.

| Area | Checks |
|---|---|
| First paint | the card renders, the poster actually decodes (`naturalWidth > 0`, so a broken `src` cannot pass), both swipe actions and the content-type tabs are present |
| Swiping | like and skip each advance the deck; four consecutive swipes never repeat a title, which would mean the deck is not advancing |
| Guest mode | a signed-out visitor can browse and swipe with no auth wall between the tap and the next card |
| Routing | `/` is public; `/collection`, `/social` and `/profile` each redirect a guest to `/login` — the browser-side mirror of the API auth guards |

## Notes from building this

**The feed has no `limit` parameter.** My first version of the contract test
assumed one. `/api/movies` always returns exactly four cards — `allMovies.slice(0, 4)`
in the route — because that is the batch the swipe deck pre-loads. The test now
pins the real contract, so changing the batch size is a deliberate decision
rather than a silent one.

**Guest routing is stricter than I expected.** Only the deck is public. Everything
touching a user's own data redirects to `/login`, which is why the routing tests
assert redirects rather than page loads.

**One allow-listed console error.** WebKit intermittently logs a bare
`TypeError: Load failed` on load. Listening on `requestfailed` and `response`
across repeated runs surfaced no failed request and no 4xx/5xx, and the UI renders
correctly. It is allow-listed by exact pattern so a genuine new error still fails
the test.

## Layout

```
tests/api/     health, feed contract, auth guards, public pages
tests/e2e/     smoke, swipe, guest mode, routing
playwright.config.ts   three projects: api, desktop-chromium, mobile-safari
.github/workflows/     API job + E2E matrix, HTML reports kept as artifacts
```

Unit tests for the data layer — the OMDb, TMDb and IMDb clients and the merge
logic — live in the application repository and run on Node's built-in test
runner. This repository covers the layers above them.

## Target

`BASE_URL` defaults to `https://swipe-movie.app` and can be pointed elsewhere:

```bash
BASE_URL=https://staging.example.com npm test
```
