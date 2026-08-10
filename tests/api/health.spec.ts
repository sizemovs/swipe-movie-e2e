import { test, expect } from '@playwright/test';

test.describe('API — service health', () => {
  test('GET /api/health reports ok with a fresh timestamp', async ({ request }) => {
    const res = await request.get('/api/health');
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body).toMatchObject({ status: 'ok' });

    // A stale timestamp would mean a cached response rather than a live service.
    const age = Date.now() - new Date(body.timestamp).getTime();
    expect(age).toBeLessThan(60_000);
  });

  test('GET /api/settings returns JSON configuration', async ({ request }) => {
    const res = await request.get('/api/settings');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/json');
    expect(typeof (await res.json())).toBe('object');
  });

  test('unknown API route returns 404, not a 200 with an HTML fallback', async ({ request }) => {
    const res = await request.get('/api/definitely-not-a-route');
    expect(res.status()).toBe(404);
  });
});
