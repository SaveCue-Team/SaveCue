import * as cheerio from 'cheerio';
import type { Dispatcher, RequestInit, Response } from 'undici';
import { ExtractionFailedError } from '../errors.js';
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

/** Parses title and thumbnail metadata from an HTML string using OG -> Twitter -> title order. */
export function parseHtmlMetadata(
  html: string,
  baseUrl: string,
): { title: string | null; thumbnailUrl: string | null } {
  const $ = cheerio.load(html);

  const rawTitle =
    $('meta[property="og:title"]').attr('content') ??
    $('meta[name="og:title"]').attr('content') ??
    $('meta[name="twitter:title"]').attr('content') ??
    $('meta[property="twitter:title"]').attr('content') ??
    $('title').first().text();

  const rawImage =
    $('meta[property="og:image"]').attr('content') ??
    $('meta[property="og:image:secure_url"]').attr('content') ??
    $('meta[name="og:image"]').attr('content') ??
    $('meta[name="twitter:image"]').attr('content') ??
    $('meta[property="twitter:image"]').attr('content');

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

  const { title, thumbnailUrl } = parseHtmlMetadata(html, finalUrl);
  if (!title && !thumbnailUrl) {
    throw new ExtractionFailedError('No metadata found in target page');
  }

  return {
    finalUrl,
    title,
    thumbnailUrl,
  };
}
