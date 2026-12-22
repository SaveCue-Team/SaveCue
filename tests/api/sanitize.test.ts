import { describe, expect, it } from 'vitest';
import { sanitizeThumbnailUrl, sanitizeTitle } from '../../api/src/security/sanitize.js';

describe('sanitizeTitle', () => {
  it('strips control characters, collapses whitespace, and preserves Vietnamese UTF-8', () => {
    expect(sanitizeTitle('  Công   thức\n\tNấu\x00 ăn  ')).toBe('Công thức Nấu ăn');
  });

  it('caps titles at 300 characters', () => {
    const longTitle = 'A'.repeat(350);
    expect(sanitizeTitle(longTitle)?.length).toBe(300);
  });

  it('returns null for empty or non-string values', () => {
    expect(sanitizeTitle('   \n\t  ')).toBeNull();
    expect(sanitizeTitle(null)).toBeNull();
    expect(sanitizeTitle(undefined)).toBeNull();
  });
});

describe('sanitizeThumbnailUrl', () => {
  it('resolves relative URLs against baseUrl', () => {
    expect(sanitizeThumbnailUrl('/images/thumb.jpg', 'https://example.com/posts/1')).toBe(
      'https://example.com/images/thumb.jpg',
    );
  });

  it('rejects non-http(s) schemes and URLs with credentials', () => {
    expect(sanitizeThumbnailUrl('javascript:alert(1)', 'https://example.com')).toBeNull();
    expect(sanitizeThumbnailUrl('data:image/png;base64,abc', 'https://example.com')).toBeNull();
    expect(sanitizeThumbnailUrl('https://user:pass@example.com/a.jpg', 'https://example.com')).toBeNull();
  });
});
