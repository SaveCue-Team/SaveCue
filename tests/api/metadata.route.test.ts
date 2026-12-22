import { afterEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { Response, type RequestInit } from 'undici';
import { buildApp } from '../../api/src/app.js';
import { loadConfig } from '../../api/src/config.js';

function createTestConfig(overrides: Partial<Record<string, string>> = {}) {
  return loadConfig({
    NODE_ENV: 'test',
    RATE_LIMIT_MAX: '30',
    RATE_LIMIT_WINDOW_MS: '60000',
    UPSTREAM_TIMEOUT_MS: '2000',
    OEMBED_TIMEOUT_MS: '1500',
    ...overrides,
  });
}

describe('SaveCueAPI routes', () => {
  const appsToClose: Array<{ close: () => Promise<void> }> = [];

  afterEach(async () => {
    while (appsToClose.length > 0) {
      const app = appsToClose.pop();
      if (app) {
        await app.close();
      }
    }
  });

  it('GET /health returns 200 { ok: true }', async () => {
    const app = await buildApp({ config: createTestConfig() });
    appsToClose.push(app);
    await app.ready();

    const res = await request(app.server).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('POST /metadata resolves YouTube via oEmbed and uses LRU cache on repeat requests', async () => {
    let fetchCount = 0;
    const fetchImpl = async (url: string, _init: RequestInit) => {
      fetchCount += 1;
      expect(url).toContain('youtube.com/oembed');
      return new Response(
        JSON.stringify({
          title: '  Học TypeScript   Nhanh  ',
          thumbnail_url: 'https://i.ytimg.com/vi/abc/hqdefault.jpg',
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    };

    const app = await buildApp({ config: createTestConfig(), fetchImpl });
    appsToClose.push(app);
    await app.ready();

    const first = await request(app.server)
      .post('/metadata')
      .send({ url: 'https://www.youtube.com/watch?v=abc' });

    expect(first.status).toBe(200);
    expect(first.body).toEqual({
      url: 'https://www.youtube.com/watch?v=abc',
      title: 'Học TypeScript Nhanh',
      thumbnailUrl: 'https://i.ytimg.com/vi/abc/hqdefault.jpg',
      source: 'youtube',
    });

    const second = await request(app.server)
      .post('/metadata')
      .send({ url: 'https://www.youtube.com/watch?v=abc' });

    expect(second.status).toBe(200);
    expect(second.body).toEqual(first.body);
    expect(fetchCount).toBe(1);
  });

  it('POST /metadata falls back to HTML OG tags and resolves relative thumbnail URLs', async () => {
    const fetchImpl = async () =>
      new Response(
        `<!doctype html>
        <html>
          <head>
            <meta property="og:title" content="Món ăn ngon cuối tuần" />
            <meta property="og:image" content="/assets/cover.webp" />
          </head>
          <body></body>
        </html>`,
        { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } },
      );

    const app = await buildApp({ config: createTestConfig(), fetchImpl });
    appsToClose.push(app);
    await app.ready();

    const res = await request(app.server)
      .post('/metadata')
      .send({ url: 'https://blog.example.com/nau-an' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      url: 'https://blog.example.com/nau-an',
      title: 'Món ăn ngon cuối tuần',
      thumbnailUrl: 'https://blog.example.com/assets/cover.webp',
      source: 'web',
    });
  });

  it('POST /metadata returns 200 with null thumbnailUrl when page only has <title>', async () => {
    const fetchImpl = async () =>
      new Response('<html><head><title>Plain Article</title></head></html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      });

    const app = await buildApp({ config: createTestConfig(), fetchImpl });
    appsToClose.push(app);
    await app.ready();

    const res = await request(app.server)
      .post('/metadata')
      .send({ url: 'https://example.com/plain' });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Plain Article');
    expect(res.body.thumbnailUrl).toBeNull();
  });

  it('POST /metadata returns 400 for missing url, invalid format, or private IP', async () => {
    const app = await buildApp({ config: createTestConfig() });
    appsToClose.push(app);
    await app.ready();

    const emptyRes = await request(app.server).post('/metadata').send({});
    expect(emptyRes.status).toBe(400);
    expect(emptyRes.body).toHaveProperty('message');

    const badUrlRes = await request(app.server)
      .post('/metadata')
      .send({ url: 'not-a-valid-url' });
    expect(badUrlRes.status).toBe(400);

    const ssrfRes = await request(app.server)
      .post('/metadata')
      .send({ url: 'http://127.0.0.1:8080/admin' });
    expect(ssrfRes.status).toBe(400);
  });

  it('POST /metadata returns 422 when upstream blocks, returns non-HTML, or lacks metadata', async () => {
    const blockedApp = await buildApp({
      config: createTestConfig(),
      fetchImpl: async () => new Response('Forbidden', { status: 403 }),
    });
    appsToClose.push(blockedApp);
    await blockedApp.ready();

    const blockedRes = await request(blockedApp.server)
      .post('/metadata')
      .send({ url: 'https://blocked.example.com/post' });
    expect(blockedRes.status).toBe(422);

    const pdfApp = await buildApp({
      config: createTestConfig(),
      fetchImpl: async () =>
        new Response('%PDF-1.4', {
          status: 200,
          headers: { 'content-type': 'application/pdf' },
        }),
    });
    appsToClose.push(pdfApp);
    await pdfApp.ready();

    const pdfRes = await request(pdfApp.server)
      .post('/metadata')
      .send({ url: 'https://example.com/doc.pdf' });
    expect(pdfRes.status).toBe(422);

    const emptyMetaApp = await buildApp({
      config: createTestConfig(),
      fetchImpl: async () =>
        new Response('<html><head></head><body>Hi</body></html>', {
          status: 200,
          headers: { 'content-type': 'text/html' },
        }),
    });
    appsToClose.push(emptyMetaApp);
    await emptyMetaApp.ready();

    const emptyMetaRes = await request(emptyMetaApp.server)
      .post('/metadata')
      .send({ url: 'https://example.com/empty' });
    expect(emptyMetaRes.status).toBe(422);
  });

  it('POST /metadata returns 504 on upstream timeout', async () => {
    const fetchImpl = async () => {
      const err = new Error('Timeout');
      err.name = 'TimeoutError';
      throw err;
    };

    const app = await buildApp({ config: createTestConfig(), fetchImpl });
    appsToClose.push(app);
    await app.ready();

    const res = await request(app.server)
      .post('/metadata')
      .send({ url: 'https://slow.example.com/page' });

    expect(res.status).toBe(504);
    expect(res.body).toHaveProperty('message');
  });

  it('POST /metadata returns 429 when exceeding rate limit per client IP', async () => {
    const app = await buildApp({
      config: createTestConfig({ RATE_LIMIT_MAX: '2' }),
      fetchImpl: async () =>
        new Response('<html><head><title>OK</title></head></html>', {
          status: 200,
          headers: { 'content-type': 'text/html' },
        }),
    });
    appsToClose.push(app);
    await app.ready();

    const clientIpHeader = { 'x-forwarded-for': '203.0.113.10' };

    const r1 = await request(app.server)
      .post('/metadata')
      .set(clientIpHeader)
      .send({ url: 'https://example.com/1' });
    const r2 = await request(app.server)
      .post('/metadata')
      .set(clientIpHeader)
      .send({ url: 'https://example.com/2' });
    const r3 = await request(app.server)
      .post('/metadata')
      .set(clientIpHeader)
      .send({ url: 'https://example.com/3' });

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r3.status).toBe(429);
    expect(r3.body).toHaveProperty('message');
  });

  it('POST /metadata rate limit cannot be bypassed by spoofing X-Forwarded-For', async () => {
    const app = await buildApp({
      config: createTestConfig({ RATE_LIMIT_MAX: '2' }),
      fetchImpl: async () =>
        new Response('<html><head><title>OK</title></head></html>', {
          status: 200,
          headers: { 'content-type': 'text/html' },
        }),
    });
    appsToClose.push(app);
    await app.ready();

    // The client prepends a different fake IP each time; the proxy appends the real one.
    const statuses: number[] = [];
    for (let i = 1; i <= 3; i++) {
      const res = await request(app.server)
        .post('/metadata')
        .set({ 'x-forwarded-for': `10.0.0.${i}, 203.0.113.10` })
        .send({ url: `https://example.com/spoof-${i}` });
      statuses.push(res.status);
    }

    expect(statuses).toEqual([200, 200, 429]);
  });
});
