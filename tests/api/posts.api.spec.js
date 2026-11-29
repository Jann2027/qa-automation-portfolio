import { test, expect } from '@playwright/test';

// Public practice REST API (fake data, safe to call)
const BASE = 'https://jsonplaceholder.typicode.com';

test.describe('REST API: /posts', () => {
  // TC-API-01 (positive: GET list)
  test('GET /posts returns 200 and a list of 100 posts @sanity @regression', async ({ request }) => {
    const res = await request.get(`${BASE}/posts`);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/json');

    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body).toHaveLength(100);
  });

  // TC-API-02 (schema check on one record)
  test('GET /posts/1 returns the expected fields and types @regression', async ({ request }) => {
    const res = await request.get(`${BASE}/posts/1`);
    expect(res.status()).toBe(200);

    const post = await res.json();
    expect(post).toEqual(
      expect.objectContaining({
        userId: expect.any(Number),
        id: 1,
        title: expect.any(String),
        body: expect.any(String),
      })
    );
  });

  // TC-API-03 (negative: not found)
  test('GET /posts/99999 returns 404 (negative) @regression', async ({ request }) => {
    const res = await request.get(`${BASE}/posts/99999`);
    expect(res.status()).toBe(404);
  });

  // TC-API-04 (filter by query parameter)
  test('GET /posts?userId=1 returns only that user\'s posts @regression', async ({ request }) => {
    const res = await request.get(`${BASE}/posts`, { params: { userId: 1 } });
    expect(res.status()).toBe(200);

    const posts = await res.json();
    expect(posts.length).toBeGreaterThan(0);
    for (const p of posts) {
      expect(p.userId).toBe(1);
    }
  });

  // TC-API-05 (create)
  test('POST /posts creates a resource and echoes the payload @regression', async ({ request }) => {
    const payload = { title: 'QA test post', body: 'created by Playwright', userId: 7 };
    const res = await request.post(`${BASE}/posts`, { data: payload });

    expect(res.status()).toBe(201);
    const created = await res.json();
    expect(created).toMatchObject(payload);
    expect(created.id).toBeDefined();
  });

  // TC-API-06 (response time sanity check)
  test('GET /posts/1 responds within 3 seconds @regression', async ({ request }) => {
    const start = Date.now();
    const res = await request.get(`${BASE}/posts/1`);
    const elapsed = Date.now() - start;

    expect(res.ok()).toBeTruthy();
    expect(elapsed).toBeLessThan(3000);
  });
});
