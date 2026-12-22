import { LRUCache } from 'lru-cache';
import type { Dispatcher, RequestInit, Response } from 'undici';
import type { AppConfig } from '../config.js';
import { TooManyConcurrentRequestsError } from '../errors.js';
import { assertPublicUrlSyntax } from '../security/ipGuard.js';
import type { MetadataResponse } from '../types/metadata.js';
import { extractViaHtml } from './htmlExtractor.js';
import { extractViaOembed } from './oembedExtractor.js';
import { detectSource } from './sourceDetector.js';

export interface MetadataServiceResult {
  data: MetadataResponse;
  cacheHit: boolean;
}

export interface MetadataServiceOptions {
  config: AppConfig;
  dispatcher?: Dispatcher;
  fetchImpl?: (input: string, init: RequestInit) => Promise<Response>;
}

/**
 * Orchestrates URL validation, LRU caching, concurrency limiting, oEmbed fast-path,
 * and HTML fallback extraction.
 */
export class MetadataService {
  private readonly cache: LRUCache<string, MetadataResponse>;
  private readonly config: AppConfig;
  private readonly dispatcher?: Dispatcher;
  private readonly fetchImpl?: (input: string, init: RequestInit) => Promise<Response>;
  private activeFetches = 0;

  constructor(options: MetadataServiceOptions) {
    this.config = options.config;
    this.dispatcher = options.dispatcher;
    this.fetchImpl = options.fetchImpl;
    this.cache = new LRUCache<string, MetadataResponse>({
      max: options.config.CACHE_MAX_ITEMS,
      ttl: options.config.CACHE_TTL_MS,
    });
  }

  async resolve(rawUrl: string): Promise<MetadataServiceResult> {
    const normalizedUrl = assertPublicUrlSyntax(rawUrl).toString();

    const cached = this.cache.get(normalizedUrl);
    if (cached) {
      return { data: cached, cacheHit: true };
    }

    if (this.activeFetches >= this.config.MAX_CONCURRENT_FETCHES) {
      throw new TooManyConcurrentRequestsError();
    }

    this.activeFetches += 1;
    try {
      const initialSource = detectSource(normalizedUrl);

      if (initialSource === 'youtube' || initialSource === 'tiktok') {
        const oembed = await extractViaOembed(initialSource, normalizedUrl, {
          timeoutMs: this.config.OEMBED_TIMEOUT_MS,
          maxRedirects: this.config.MAX_REDIRECTS,
          dispatcher: this.dispatcher,
          fetchImpl: this.fetchImpl,
        });

        if (oembed) {
          const result: MetadataResponse = {
            url: normalizedUrl,
            title: oembed.title,
            thumbnailUrl: oembed.thumbnailUrl,
            source: initialSource,
          };
          this.cache.set(normalizedUrl, result);
          return { data: result, cacheHit: false };
        }
      }

      const htmlResult = await extractViaHtml(normalizedUrl, {
        timeoutMs: this.config.UPSTREAM_TIMEOUT_MS,
        maxRedirects: this.config.MAX_REDIRECTS,
        maxHtmlBytes: this.config.MAX_HTML_BYTES,
        dispatcher: this.dispatcher,
        fetchImpl: this.fetchImpl,
      });

      const finalSource = detectSource(htmlResult.finalUrl);
      const result: MetadataResponse = {
        url: htmlResult.finalUrl,
        title: htmlResult.title,
        thumbnailUrl: htmlResult.thumbnailUrl,
        source: finalSource,
      };

      this.cache.set(normalizedUrl, result);
      return { data: result, cacheHit: false };
    } finally {
      this.activeFetches -= 1;
    }
  }
}
