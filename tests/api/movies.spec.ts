import { test, expect } from '@playwright/test';

test.describe('API — movie feed', () => {
  test('GET /api/movies returns a non-empty list', async ({ request }) => {
    const res = await request.get('/api/movies');
    expect(res.status()).toBe(200);

    const movies = await res.json();
    expect(Array.isArray(movies)).toBe(true);
    expect(movies.length).toBeGreaterThan(0);
  });

  test('every card carries the fields the UI renders', async ({ request }) => {
    const movies = await (await request.get('/api/movies')).json();

    for (const movie of movies) {
      expect(movie, `movie ${movie.id}`).toMatchObject({
        id: expect.anything(),
        title: expect.any(String),
      });
      expect(movie.title.length).toBeGreaterThan(0);

      // year and poster drive the card layout; a null poster leaves a hole in the UI
      if (movie.year !== null && movie.year !== undefined) {
        expect(Number(movie.year)).toBeGreaterThan(1880);
      }
      if (movie.poster) {
        expect(movie.poster).toMatch(/^https?:\/\//);
      }
    }
  });

  test('a request returns exactly one deck batch', async ({ request }) => {
    // The endpoint deliberately hands out a fixed batch of 4 cards per call
    // (routes/movies.js: allMovies.slice(0, 4)) — the UI pre-loads that many.
    // Changing the batch size changes swipe behaviour, so it is worth pinning.
    const movies = await (await request.get('/api/movies')).json();
    expect(movies).toHaveLength(4);
  });

  test('unsupported query parameters are ignored rather than breaking the feed', async ({ request }) => {
    const res = await request.get('/api/movies?limit=3&sort=nonsense&page=99');
    expect(res.status()).toBe(200);
    expect(await res.json()).toHaveLength(4);
  });

  test('poster URLs actually resolve', async ({ request }) => {
    const movies = await (await request.get('/api/movies')).json();
    const withPoster = movies.filter((m: { poster?: string }) => m.poster).slice(0, 3);
    expect(withPoster.length).toBeGreaterThan(0);

    for (const movie of withPoster) {
      const img = await request.get(movie.poster);
      expect(img.status(), `poster for "${movie.title}"`).toBe(200);
      expect(img.headers()['content-type']).toContain('image');
    }
  });
});
