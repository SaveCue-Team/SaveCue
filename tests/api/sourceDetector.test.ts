import { describe, expect, it } from 'vitest';
import { detectSource } from '../../api/src/services/sourceDetector.js';

describe('detectSource', () => {
  it('detects youtube variants', () => {
    expect(detectSource('https://www.youtube.com/watch?v=abc')).toBe('youtube');
    expect(detectSource('https://m.youtube.com/shorts/xyz')).toBe('youtube');
    expect(detectSource('https://youtu.be/abc')).toBe('youtube');
  });

  it('detects tiktok variants', () => {
    expect(detectSource('https://www.tiktok.com/@user/video/123')).toBe('tiktok');
    expect(detectSource('https://vt.tiktok.com/ZS123/')).toBe('tiktok');
    expect(detectSource('https://vm.tiktok.com/ZM123/')).toBe('tiktok');
  });

  it('detects facebook variants', () => {
    expect(detectSource('https://www.facebook.com/share/v/123')).toBe('facebook');
    expect(detectSource('https://m.facebook.com/story.php?id=1')).toBe('facebook');
    expect(detectSource('https://fb.watch/abc123/')).toBe('facebook');
  });

  it('falls back to web for other domains or spoofed subdomains', () => {
    expect(detectSource('https://vnexpress.net/bai-viet-1.html')).toBe('web');
    expect(detectSource('https://youtube.com.evil.com/watch')).toBe('web');
    expect(detectSource('invalid-url')).toBe('web');
  });
});
