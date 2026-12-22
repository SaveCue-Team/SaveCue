import type { Dispatcher, RequestInit, Response } from 'undici';
import { readBoundedBody, safeFetch } from '../security/safeFetch.js';
import { sanitizeThumbnailUrl, sanitizeTitle } from '../security/sanitize.js';
import type { SourceType } from '../types/metadata.js';

const MAX_OEMBED_BYTES = 64 * 1024;

export interface ExtractedMetadata {
  title: string | null;
  thumbnailUrl: string | null;
}

export interface OembedDependencies {
  timeoutMs: number;
  maxRedirects: number;
  dispatcher?: Dispatcher;
  fetchImpl?: (input: string, init: RequestInit) => Promise<Response>;
}

function buildOembedEndpoint(source: SourceType, targetUrl: string): string | null {
  const encoded = encodeURIComponent(targetUrl);
  if (source === 'youtube') {
    return `https://www.youtube.com/oembed?url=${encoded}&format=json`;
  }
  if (source === 'tiktok') {
    return `https://www.tiktok.com/oembed?url=${encoded}`;
  }
  return null;
}

/**
 * Attempts fast, reliable metadata extraction via official oEmbed endpoints
 * for YouTube and TikTok. Returns null on miss/error so caller can fall back to HTML.
 */
export async function extractViaOembed(
  source: SourceType,
  targetUrl: string,
  deps: OembedDependencies,
): Promise<ExtractedMetadata | null> {
  const endpoint = buildOembedEndpoint(source, targetUrl);
  if (!endpoint) {
    return null;
  }

  try {
    const { response } = await safeFetch(endpoint, {
      timeoutMs: deps.timeoutMs,
      maxRedirects: deps.maxRedirects,
      accept: 'application/json',
      dispatcher: deps.dispatcher,
      fetchImpl: deps.fetchImpl,
    });

    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      return null;
    }

    const rawJson = await readBoundedBody(response, MAX_OEMBED_BYTES, false);
    const parsed = JSON.parse(rawJson) as {
      title?: unknown;
      thumbnail_url?: unknown;
    };

    const title = sanitizeTitle(typeof parsed.title === 'string' ? parsed.title : null);
    const thumbnailUrl = sanitizeThumbnailUrl(
      typeof parsed.thumbnail_url === 'string' ? parsed.thumbnail_url : null,
      targetUrl,
    );

    if (!title && !thumbnailUrl) {
      return null;
    }

    return { title, thumbnailUrl };
  } catch {
    return null;
  }
}
