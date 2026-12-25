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

export function isLoginWallTitle(title: string | null, url: string): boolean {
  if (!title) return false;
  const host = hostOf(url);
  if (!host || !LOGIN_WALL_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) return false;
  const text = title.trim();
  return LOGIN_WALL_TITLES.some((pattern) => pattern.test(text));
}
