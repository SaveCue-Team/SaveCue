const MAX_TITLE_LENGTH = 300;
const MAX_THUMBNAIL_URL_LENGTH = 2048;
const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;

/** Strips control characters, collapses whitespace, and caps length for safe display. */
export function sanitizeTitle(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') {
    return null;
  }

  const cleaned = raw.replace(CONTROL_CHARS_REGEX, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return null;
  }

  return cleaned.length > MAX_TITLE_LENGTH
    ? cleaned.slice(0, MAX_TITLE_LENGTH).trim()
    : cleaned;
}

/** Resolves relative URLs against `baseUrl` and permits only http(s) URLs without credentials. */
export function sanitizeThumbnailUrl(
  raw: string | null | undefined,
  baseUrl: string,
): string | null {
  if (typeof raw !== 'string') {
    return null;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const resolved = new URL(trimmed, baseUrl);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return null;
    }
    if (resolved.username !== '' || resolved.password !== '') {
      return null;
    }
    const serialized = resolved.toString();
    return serialized.length <= MAX_THUMBNAIL_URL_LENGTH ? serialized : null;
  } catch {
    return null;
  }
}
