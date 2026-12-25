import { Parser } from 'htmlparser2';
import type { Dispatcher, RequestInit, Response } from 'undici';
import { ExtractionFailedError } from '../errors.js';
import { cleanSocialTitle, isLoginWallTitle } from './loginWall.js';
import { readBoundedBody, safeFetch } from '../security/safeFetch.js';
import { sanitizeThumbnailUrl, sanitizeTitle } from '../security/sanitize.js';

export interface HtmlExtractorDependencies {
  timeoutMs: number;
  maxRedirects: number;
  maxHtmlBytes: number;
  dispatcher?: Dispatcher;
  fetchImpl?: (input: string, init: RequestInit) => Promise<Response>;
}

export interface HtmlExtractionResult {
  finalUrl: string;
  title: string | null;
  thumbnailUrl: string | null;
}

function isHtmlContentType(contentType: string | null): boolean {
  if (!contentType) {
    return true;
  }
  const normalized = contentType.toLowerCase();
  return normalized.includes('text/html') || normalized.includes('application/xhtml+xml');
}

/** `<meta>` tags to read, as "attribute:value", in priority order. */
const TITLE_KEYS = ['property:og:title', 'name:og:title', 'name:twitter:title', 'property:twitter:title'];
const IMAGE_KEYS = [
  'property:og:image',
  'property:og:image:secure_url',
  'name:og:image',
  'name:twitter:image',
  'property:twitter:image',
];
const WANTED_KEYS = new Set([...TITLE_KEYS, ...IMAGE_KEYS]);

interface CollectedTags {
  /** First matching tag per key; value is its `content` attribute (may be undefined). */
  meta: Map<string, string | undefined>;
  /** Text of the first `<title>` element, or undefined when there is none. */
  title: string | undefined;
}

/**
 * Single streaming pass over the HTML with htmlparser2 (no DOM, no CSS selector engine).
 * Replaces cheerio, whose parse5 dependency has an unpatched DoS advisory (GHSA-wp8c-jm64-5g84)
 * and this service parses HTML from arbitrary, untrusted URLs.
 */
function collectTags(html: string): CollectedTags {
  const meta = new Map<string, string | undefined>();
  let title: string | undefined;
  let inTitle = false;
  let titleDone = false;
  let titleBuffer = '';

  const parser = new Parser(
    {
      onopentag(name, attribs) {
        if (name === 'meta') {
          for (const attr of ['property', 'name'] as const) {
            const value = attribs[attr];
            if (value === undefined) continue;
            const key = `${attr}:${value}`;
            if (WANTED_KEYS.has(key) && !meta.has(key)) {
              meta.set(key, attribs.content);
            }
          }
        } else if (name === 'title' && !titleDone) {
          inTitle = true;
          titleBuffer = '';
        }
      },
      ontext(text) {
        if (inTitle) titleBuffer += text;
      },
      onclosetag(name) {
        if (name === 'title' && inTitle) {
          inTitle = false;
          titleDone = true;
          title = titleBuffer;
        }
      },
    },
    { decodeEntities: true, lowerCaseTags: true, lowerCaseAttributeNames: true },
  );
  parser.write(html);
  parser.end();
  if (inTitle && !titleDone) title = titleBuffer; // truncated document

  return { meta, title };
}

function firstPresent(meta: Map<string, string | undefined>, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = meta.get(key);
    if (value !== undefined) return value;
  }
  return undefined;
}

/** Parses title and thumbnail metadata from an HTML string using OG -> Twitter -> title order. */
export function parseHtmlMetadata(
  html: string,
  baseUrl: string,
): { title: string | null; thumbnailUrl: string | null } {
  const { meta, title } = collectTags(html);

  const rawTitle = firstPresent(meta, TITLE_KEYS) ?? title ?? '';
  const rawImage = firstPresent(meta, IMAGE_KEYS);

  return {
    title: sanitizeTitle(rawTitle),
    thumbnailUrl: sanitizeThumbnailUrl(rawImage, baseUrl),
  };
}

/** Fetches HTML safely (bounded stream, stopping at </head>) and extracts metadata. */
export async function extractViaHtml(
  targetUrl: string,
  deps: HtmlExtractorDependencies,
): Promise<HtmlExtractionResult> {
  const { response, finalUrl } = await safeFetch(targetUrl, {
    timeoutMs: deps.timeoutMs,
    maxRedirects: deps.maxRedirects,
    dispatcher: deps.dispatcher,
    fetchImpl: deps.fetchImpl,
  });

  if (response.status >= 400) {
    await response.body?.cancel().catch(() => undefined);
    throw new ExtractionFailedError(`Target page returned HTTP ${response.status}`);
  }

  const contentType = response.headers.get('content-type');
  if (!isHtmlContentType(contentType)) {
    await response.body?.cancel().catch(() => undefined);
    throw new ExtractionFailedError('Target URL does not return HTML content');
  }

  const html = await readBoundedBody(response, deps.maxHtmlBytes, true);
  if (!html.trim()) {
    throw new ExtractionFailedError('Target page returned empty body');
  }

  const parsed = parseHtmlMetadata(html, finalUrl);
  const title = isLoginWallTitle(parsed.title, finalUrl) ? null : cleanSocialTitle(parsed.title, finalUrl);
  const { thumbnailUrl } = parsed;
  if (!title && !thumbnailUrl) {
    throw new ExtractionFailedError('No metadata found in target page');
  }

  return {
    finalUrl,
    title,
    thumbnailUrl,
  };
}
