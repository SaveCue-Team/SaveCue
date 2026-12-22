import dns from 'node:dns';
import type { LookupAddress } from 'node:dns';
import { Agent, fetch as undiciFetch, type Dispatcher, type RequestInit, type Response } from 'undici';
import {
  ExtractionFailedError,
  InvalidUrlError,
  UpstreamTimeoutError,
} from '../errors.js';
import { assertPublicUrlSyntax, isPublicUnicastIp } from './ipGuard.js';

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const HEAD_CLOSE_REGEX = /<\/head>/i;
const DEFAULT_USER_AGENT = 'SaveCueBot/1.0 (+https://github.com/SaveCue-Team/SaveCue)';

export interface SafeFetchOptions {
  timeoutMs: number;
  maxRedirects: number;
  accept?: string;
  dispatcher?: Dispatcher;
  fetchImpl?: (input: string, init: RequestInit) => Promise<Response>;
}

export interface SafeFetchResult {
  response: Response;
  finalUrl: string;
}

/**
 * Resolves DNS once and validates every returned IP before opening the TCP socket,
 * preventing DNS rebinding (TOCTOU) SSRF attacks.
 */
export function safeDnsLookup(
  hostname: string,
  options: dns.LookupOptions & { all?: boolean },
  callback: (err: NodeJS.ErrnoException | null, address: string | LookupAddress[], family?: number) => void,
): void {
  dns.lookup(hostname, { all: true }, (err, addresses) => {
    if (err) {
      callback(err, '');
      return;
    }
    if (!addresses || addresses.length === 0) {
      callback(new InvalidUrlError('DNS resolution returned no addresses') as unknown as NodeJS.ErrnoException, '');
      return;
    }

    for (const entry of addresses) {
      if (!isPublicUnicastIp(entry.address)) {
        callback(
          new InvalidUrlError('Target host resolves to a non-public IP address') as unknown as NodeJS.ErrnoException,
          '',
        );
        return;
      }
    }

    if (options.all) {
      callback(null, addresses);
      return;
    }

    const first = addresses[0]!;
    callback(null, first.address, first.family);
  });
}

/** Creates an Undici Agent enforcing public-IP-only DNS lookup and header timeouts. */
export function createSafeAgent(headersTimeoutMs: number): Agent {
  return new Agent({
    headersTimeout: headersTimeoutMs,
    connect: {
      lookup: safeDnsLookup as unknown as NonNullable<Agent.Options['connect']> extends infer C
        ? C extends { lookup?: infer L }
          ? L
          : never
        : never,
    },
  });
}

const TIMEOUT_ERROR_NAMES = new Set(['TimeoutError', 'AbortError', 'HeadersTimeoutError', 'BodyTimeoutError']);
const TIMEOUT_ERROR_CODES = new Set(['UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT', 'UND_ERR_CONNECT_TIMEOUT']);

/**
 * Undici's fetch wraps network failures as `TypeError: fetch failed` and puts the real
 * error (e.g. HeadersTimeoutError) in `cause`, so the cause chain must be inspected too.
 */
function isTimeoutOrAbortError(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current instanceof Error; depth++) {
    const code = (current as { code?: unknown }).code;
    if (TIMEOUT_ERROR_NAMES.has(current.name) || (typeof code === 'string' && TIMEOUT_ERROR_CODES.has(code))) {
      return true;
    }
    current = current.cause;
  }
  return false;
}

function findInvalidUrlInCause(error: unknown): InvalidUrlError | null {
  let current: unknown = error;
  for (let depth = 0; depth < 3 && current; depth++) {
    if (current instanceof InvalidUrlError) {
      return current;
    }
    current = current instanceof Error ? current.cause : undefined;
  }
  return null;
}

/**
 * Fetches an external URL while preventing SSRF redirect bypasses, DNS rebinding,
 * and hanging upstream connections.
 */
export async function safeFetch(rawUrl: string, options: SafeFetchOptions): Promise<SafeFetchResult> {
  const fetchFn = options.fetchImpl ?? undiciFetch;
  const signal = AbortSignal.timeout(options.timeoutMs);

  let currentUrl = assertPublicUrlSyntax(rawUrl);

  for (let hop = 0; hop <= options.maxRedirects; hop++) {
    let response: Response;
    try {
      response = await fetchFn(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal,
        dispatcher: options.dispatcher,
        headers: {
          'User-Agent': DEFAULT_USER_AGENT,
          Accept: options.accept ?? 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'vi,en-US;q=0.9,en;q=0.8',
        },
      });
    } catch (error) {
      const invalidUrl = findInvalidUrlInCause(error);
      if (invalidUrl) {
        throw invalidUrl;
      }
      if (isTimeoutOrAbortError(error)) {
        throw new UpstreamTimeoutError();
      }
      throw new ExtractionFailedError('Failed to connect to target URL');
    }

    if (REDIRECT_STATUSES.has(response.status)) {
      await response.body?.cancel().catch(() => undefined);

      const location = response.headers.get('location');
      if (!location) {
        throw new ExtractionFailedError('Upstream redirect missing Location header');
      }
      if (hop === options.maxRedirects) {
        throw new ExtractionFailedError('Exceeded maximum redirect hops');
      }

      let resolvedNext: string;
      try {
        resolvedNext = new URL(location, currentUrl).toString();
      } catch {
        throw new InvalidUrlError('Upstream redirected to an invalid URL');
      }

      currentUrl = assertPublicUrlSyntax(resolvedNext);
      continue;
    }

    return {
      response,
      finalUrl: currentUrl.toString(),
    };
  }

  throw new ExtractionFailedError('Exceeded maximum redirect hops');
}

/**
 * Streams a response body up to `maxBytes` (post-decompression) and stops early
 * once `</head>` is observed when `stopAtHeadClose` is enabled.
 */
export async function readBoundedBody(
  response: Response,
  maxBytes: number,
  stopAtHeadClose = false,
): Promise<string> {
  if (!response.body) {
    return '';
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let totalBytes = 0;
  let result = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (!value || value.byteLength === 0) {
        continue;
      }

      const remaining = maxBytes - totalBytes;
      if (remaining <= 0) {
        await reader.cancel().catch(() => undefined);
        break;
      }

      const slice = value.byteLength > remaining ? value.subarray(0, remaining) : value;
      totalBytes += slice.byteLength;
      result += decoder.decode(slice, { stream: true });

      if (stopAtHeadClose && HEAD_CLOSE_REGEX.test(result)) {
        await reader.cancel().catch(() => undefined);
        break;
      }

      if (totalBytes >= maxBytes) {
        await reader.cancel().catch(() => undefined);
        break;
      }
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    if (isTimeoutOrAbortError(error)) {
      throw new UpstreamTimeoutError();
    }
    throw new ExtractionFailedError('Failed while reading upstream response');
  }

  result += decoder.decode();
  return result;
}
