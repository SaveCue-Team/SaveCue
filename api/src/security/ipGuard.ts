import ipaddr from 'ipaddr.js';
import { InvalidUrlError } from '../errors.js';

const MAX_URL_LENGTH = 2048;

/**
 * Returns true only when `ip` is a valid public unicast address.
 * Blocks loopback, private, link-local, CGNAT, multicast, unspecified, and IPv4-mapped private IPv6.
 */
export function isPublicUnicastIp(ip: string): boolean {
  try {
    const parsed = ipaddr.process(ip);
    return parsed.range() === 'unicast';
  } catch {
    return false;
  }
}

/**
 * Validates URL syntax, length, HTTP(S) protocol, absence of userinfo credentials,
 * and rejects non-public IP literals immediately.
 */
export function assertPublicUrlSyntax(rawUrl: string): URL {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) {
    throw new InvalidUrlError('URL must be a non-empty string up to 2048 characters');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new InvalidUrlError('Invalid URL format');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new InvalidUrlError('Only http and https URLs are supported');
  }

  if (parsed.username !== '' || parsed.password !== '') {
    throw new InvalidUrlError('URLs containing credentials are not allowed');
  }

  const bareHost = parsed.hostname.replace(/^\[|\]$/g, '');
  if (!bareHost) {
    throw new InvalidUrlError('URL host is missing');
  }

  if (ipaddr.isValid(bareHost) && !isPublicUnicastIp(bareHost)) {
    throw new InvalidUrlError('Target host IP address is not permitted');
  }

  return parsed;
}
