import { describe, expect, it } from 'vitest';
import { Response } from 'undici';
import {
  ExtractionFailedError,
  InvalidUrlError,
  UpstreamTimeoutError,
} from '../../api/src/errors.js';
import { readBoundedBody, safeFetch } from '../../api/src/security/safeFetch.js';

describe('safeFetch', () => {
  it('follows safe public redirects up to maxRedirects and returns finalUrl', async () => {
    let calls = 0;
    const fetchImpl = async (url: string) => {
      calls += 1;
      if (calls === 1) {
        return new Response(null, {
          status: 302,
          headers: { location: '/article/final' },
        });
      }
      expect(url).toBe('https://example.com/article/final');
      return new Response('<html><head><title>Final</title></head></html>', { status: 200 });
    };

    const result = await safeFetch('https://example.com/short', {
      timeoutMs: 3000,
      maxRedirects: 5,
      fetchImpl,
    });

    expect(result.finalUrl).toBe('https://example.com/article/final');
    expect(result.response.status).toBe(200);
  });

  it('blocks redirect bypass to private or metadata IP addresses', async () => {
    const fetchImpl = async () =>
      new Response(null, {
        status: 302,
        headers: { location: 'http://169.254.169.254/latest/meta-data/' },
      });

    await expect(
      safeFetch('https://evil.example.com/redirect', {
        timeoutMs: 3000,
        maxRedirects: 5,
        fetchImpl,
      }),
    ).rejects.toThrow(InvalidUrlError);
  });

  it('blocks redirect to non-http schemes such as file://', async () => {
    const fetchImpl = async () =>
      new Response(null, {
        status: 301,
        headers: { location: 'file:///etc/passwd' },
      });

    await expect(
      safeFetch('https://evil.example.com/redirect', {
        timeoutMs: 3000,
        maxRedirects: 5,
        fetchImpl,
      }),
    ).rejects.toThrow(InvalidUrlError);
  });

  it('rejects redirect chains exceeding maxRedirects', async () => {
    const fetchImpl = async () =>
      new Response(null, {
        status: 302,
        headers: { location: 'https://example.com/loop' },
      });

    await expect(
      safeFetch('https://example.com/loop', {
        timeoutMs: 3000,
        maxRedirects: 2,
        fetchImpl,
      }),
    ).rejects.toThrow(ExtractionFailedError);
  });

  it('maps TimeoutError / AbortError to UpstreamTimeoutError (504)', async () => {
    const fetchImpl = async () => {
      const err = new Error('The operation was aborted due to timeout');
      err.name = 'TimeoutError';
      throw err;
    };

    await expect(
      safeFetch('https://slow.example.com', {
        timeoutMs: 100,
        maxRedirects: 5,
        fetchImpl,
      }),
    ).rejects.toThrow(UpstreamTimeoutError);
  });

  it('maps undici "fetch failed" with a timeout cause to UpstreamTimeoutError (504)', async () => {
    // Shape of the real error from undici when headersTimeout expires.
    const fetchImpl = async () => {
      const cause = Object.assign(new Error('Headers Timeout Error'), {
        name: 'HeadersTimeoutError',
        code: 'UND_ERR_HEADERS_TIMEOUT',
      });
      throw new TypeError('fetch failed', { cause });
    };

    await expect(
      safeFetch('https://slow.example.com', {
        timeoutMs: 100,
        maxRedirects: 5,
        fetchImpl,
      }),
    ).rejects.toThrow(UpstreamTimeoutError);
  });

  it('keeps non-timeout network failures as ExtractionFailedError (422)', async () => {
    const fetchImpl = async () => {
      const cause = Object.assign(new Error('getaddrinfo ENOTFOUND'), { code: 'ENOTFOUND' });
      throw new TypeError('fetch failed', { cause });
    };

    await expect(
      safeFetch('https://does-not-exist.example.com', {
        timeoutMs: 100,
        maxRedirects: 5,
        fetchImpl,
      }),
    ).rejects.toThrow(ExtractionFailedError);
  });
});

describe('readBoundedBody', () => {
  it('stops reading early once </head> is seen across chunks', async () => {
    const encoder = new TextEncoder();
    let chunksRead = 0;

    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        chunksRead += 1;
        if (chunksRead === 1) {
          controller.enqueue(encoder.encode('<html><head><title>Hi</title></he'));
        } else if (chunksRead === 2) {
          controller.enqueue(encoder.encode('ad><body>Huge body'));
        } else {
          controller.enqueue(encoder.encode('x'.repeat(10_000)));
        }
      },
    });

    const response = new Response(stream, { status: 200 });
    const text = await readBoundedBody(response, 1024 * 1024, true);

    expect(text).toContain('</head>');
    expect(chunksRead).toBe(2);
  });

  it('caps decoded bytes at maxBytes even for large streams', async () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('a'.repeat(500)));
        controller.enqueue(encoder.encode('b'.repeat(500)));
        controller.close();
      },
    });

    const response = new Response(stream, { status: 200 });
    const text = await readBoundedBody(response, 600, false);

    expect(text.length).toBe(600);
    expect(text.startsWith('a'.repeat(500))).toBe(true);
  });
});
