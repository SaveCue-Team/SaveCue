import type { SourceType } from '../types/metadata.js';

const DOMAIN_RULES: Array<{ source: Exclude<SourceType, 'web'>; domains: string[] }> = [
  {
    source: 'youtube',
    domains: ['youtube.com', 'youtu.be', 'youtube-nocookie.com'],
  },
  {
    source: 'tiktok',
    domains: ['tiktok.com'],
  },
  {
    source: 'facebook',
    domains: ['facebook.com', 'fb.watch', 'fb.com'],
  },
];

/** Normalizes hostname and classifies URLs into supported SaveCue content sources. */
export function detectSource(input: string | URL): SourceType {
  let hostname: string;
  try {
    hostname = (typeof input === 'string' ? new URL(input) : input).hostname.toLowerCase();
  } catch {
    return 'web';
  }

  for (const rule of DOMAIN_RULES) {
    if (
      rule.domains.some(
        (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
      )
    ) {
      return rule.source;
    }
  }

  return 'web';
}
