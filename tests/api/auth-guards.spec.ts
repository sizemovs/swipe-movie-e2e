import { test, expect } from '@playwright/test';

// These are the endpoints that mutate a user's data. If any of them ever starts
// answering without a token, that is a security regression, not a cosmetic bug.
const protectedRoutes = [
  { method: 'post' as const, path: '/api/users/1/follow', label: 'follow a user' },
  { method: 'delete' as const, path: '/api/users/1/follow', label: 'unfollow a user' },
  { method: 'post' as const, path: '/api/users/1/collection-groups', label: 'create a collection group' },
  { method: 'put' as const, path: '/api/users/1/filters', label: 'change filters' },
  { method: 'post' as const, path: '/api/comments/1', label: 'post a comment' },
];

test.describe('API — authentication guards', () => {
  for (const route of protectedRoutes) {
    test(`${route.label} is rejected without a token`, async ({ request }) => {
      const res = await request[route.method](route.path, { data: {} });
      expect(res.status(), `${route.method.toUpperCase()} ${route.path}`).toBe(401);
    });
  }

  test('a malformed bearer token is rejected too', async ({ request }) => {
    const res = await request.post('/api/users/1/follow', {
      headers: { Authorization: 'Bearer not-a-real-token' },
      data: {},
    });
    expect([401, 403]).toContain(res.status());
  });
});

test.describe('API — public pages', () => {
  for (const path of ['/privacy', '/terms']) {
    test(`${path} is reachable and returns HTML`, async ({ request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('text/html');
      expect((await res.text()).length).toBeGreaterThan(500);
    });
  }
});
