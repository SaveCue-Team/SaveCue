import { describe, expect, it } from 'vitest';
import { isLoginWallTitle } from '../../api/src/services/loginWall.js';

describe('isLoginWallTitle', () => {
  it.each([
    ['Đăng nhập hoặc đăng ký để xem', 'https://www.facebook.com/share/v/1AbCdEfGhI/'],
    ['Log in to Facebook', 'https://m.facebook.com/story.php?id=1'],
    ['Facebook', 'https://www.facebook.com/groups/1'],
    ['Instagram', 'https://www.instagram.com/p/C1a2b3c4d5e/'],
    ['Login • Instagram', 'https://www.instagram.com/reel/DCZxkGYz1QK/'],
  ])('treats "%s" on %s as a login page', (title, url) => {
    expect(isLoginWallTitle(title, url)).toBe(true);
  });

  it('keeps real posts that mention registration or login', () => {
    expect(isLoginWallTitle('Mở đăng ký khóa học tiếng Nhật N4 | Facebook', 'https://www.facebook.com/groups/1/posts/2')).toBe(false);
    expect(isLoginWallTitle('Cách bảo mật khi log in trên máy lạ | Facebook', 'https://www.facebook.com/groups/1/posts/3')).toBe(false);
  });

  it('keeps real Facebook titles', () => {
    expect(
      isLoginWallTitle(
        '64K lượt xem · 1,3K cảm xúc | How to share with just friends. | Facebook',
        'https://www.facebook.com/facebook/videos/10153231379946729/',
      ),
    ).toBe(false);
  });

  it('never touches other sites, even when the title mentions login', () => {
    expect(isLoginWallTitle('Hướng dẫn đăng nhập an toàn', 'https://vnexpress.net/a')).toBe(false);
    expect(isLoginWallTitle('Instagram', 'https://example.com/instagram')).toBe(false);
    expect(isLoginWallTitle('Facebook', 'https://notfacebook.com/x')).toBe(false);
  });

  it('ignores empty titles and bad URLs', () => {
    expect(isLoginWallTitle(null, 'https://www.facebook.com/x')).toBe(false);
    expect(isLoginWallTitle('Facebook', 'not a url')).toBe(false);
  });
});
