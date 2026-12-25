/**
 * Facebook and Instagram show a login page to servers that are not signed in.
 * Its title ("Đăng nhập hoặc đăng ký để xem", "Instagram", "Log in to Facebook"…) is not the
 * content's title: returning it would label the bookmark wrongly, so we treat it as no title.
 * Checked only on these hosts, so ordinary pages that mention "login" are never affected.
 */
const LOGIN_WALL_HOSTS = ['facebook.com', 'fb.com', 'fb.watch', 'instagram.com'];

// Anchored to the start: real post titles can contain "đăng ký" or "login" in the middle.
const LOGIN_WALL_TITLES = [
  /^(facebook|instagram)$/i,
  /^đăng nhập\b/i,
  /^(log ?in|sign ?up)\b/i,
];

function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function isLoginWallHost(url: string): boolean {
  const host = hostOf(url);
  return !!host && LOGIN_WALL_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

export function isLoginWallTitle(title: string | null, url: string): boolean {
  if (!title || !isLoginWallHost(url)) return false;
  const text = title.trim();
  return LOGIN_WALL_TITLES.some((pattern) => pattern.test(text));
}

// "64K lượt xem · 1,3K cảm xúc | " before the real title (Vietnamese or English counters).
const COUNT = String.raw`[\d.,]+\s*[KMB]?\s*(?:lượt xem|cảm xúc|bình luận|lượt chia sẻ|views?|reactions?|comments?|shares?)`;
const LEADING_STATS = new RegExp(`^${COUNT}(?:\\s*·\\s*${COUNT})*\\s*\\|\\s*`, 'i');
const TRAILING_SITE = /\s*[|·-]\s*(?:facebook|instagram)\s*$/i;

/**
 * Facebook/Instagram titles wrap the post text in counters and the site name:
 * "64K lượt xem · 1,3K cảm xúc | How to share with just friends. | Facebook" → "How to share with just friends."
 * Only on these hosts. If only counters and the site name remain, there is no real title: null.
 */
export function cleanSocialTitle(title: string | null, url: string): string | null {
  if (!title || !isLoginWallHost(url)) return title;
  const cleaned = title.trim().replace(LEADING_STATS, '').replace(TRAILING_SITE, '').trim();
  return cleaned && !/^(facebook|instagram)$/i.test(cleaned) ? cleaned : null;
}
