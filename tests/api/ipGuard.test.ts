import { describe, expect, it } from 'vitest';
import { InvalidUrlError } from '../../api/src/errors.js';
import { assertPublicUrlSyntax, isPublicUnicastIp } from '../../api/src/security/ipGuard.js';

describe('isPublicUnicastIp', () => {
  it('allows public IPv4 and IPv6 unicast addresses', () => {
    expect(isPublicUnicastIp('8.8.8.8')).toBe(true);
    expect(isPublicUnicastIp('1.1.1.1')).toBe(true);
    expect(isPublicUnicastIp('2606:4700:4700::1111')).toBe(true);
  });

  it('blocks loopback, private, link-local, CGNAT, and unspecified IPv4 addresses', () => {
    const blockedIpv4 = [
      '127.0.0.1',
      '127.255.255.254',
      '10.0.0.1',
      '172.16.0.1',
      '172.31.255.254',
      '192.168.1.1',
      '169.254.169.254',
      '100.64.0.1',
      '0.0.0.0',
      '224.0.0.1',
    ];
    for (const ip of blockedIpv4) {
      expect(isPublicUnicastIp(ip)).toBe(false);
    }
  });

  it('blocks loopback, unique-local, link-local, and IPv4-mapped private IPv6 addresses', () => {
    const blockedIpv6 = [
      '::1',
      '::',
      'fe80::1',
      'fc00::1',
      'fd12:3456:789a::1',
      '::ffff:127.0.0.1',
      '::ffff:10.0.0.1',
      '::ffff:169.254.169.254',
    ];
    for (const ip of blockedIpv6) {
      expect(isPublicUnicastIp(ip)).toBe(false);
    }
  });

  it('returns false for malformed IP strings', () => {
    expect(isPublicUnicastIp('not-an-ip')).toBe(false);
    expect(isPublicUnicastIp('')).toBe(false);
  });
});

describe('assertPublicUrlSyntax', () => {
  it('accepts valid http and https URLs including TikTok @handle paths', () => {
    const yt = assertPublicUrlSyntax('https://www.youtube.com/watch?v=abc123');
    expect(yt.hostname).toBe('www.youtube.com');

    const tt = assertPublicUrlSyntax('https://www.tiktok.com/@savecue/video/123456');
    expect(tt.pathname).toBe('/@savecue/video/123456');
  });

  it('rejects non-http protocols, credentials, overly long URLs, and private IP literals', () => {
    const invalidInputs = [
      '',
      '   ',
      'not a url',
      'ftp://example.com/file',
      'javascript:alert(1)',
      'file:///etc/passwd',
      'https://youtube.com@127.0.0.1/watch',
      'http://127.0.0.1:3000',
      'http://2130706433',
      'http://0x7f000001',
      'http://[::1]/',
      'http://[::ffff:169.254.169.254]/latest/meta-data/',
      `https://example.com/${'a'.repeat(2040)}`,
    ];

    for (const input of invalidInputs) {
      expect(() => assertPublicUrlSyntax(input)).toThrow(InvalidUrlError);
    }
  });
});
