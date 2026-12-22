import { describe, expect, it } from 'vitest';
import { parseHtmlMetadata } from '../../api/src/services/htmlExtractor.js';

const BASE = 'https://example.com/articles/1';

const page = (head: string, body = '') =>
  `<!doctype html><html><head>${head}</head><body>${body}</body></html>`;

describe('parseHtmlMetadata', () => {
  it('prefers og:title over twitter:title and <title>', () => {
    const html = page(
      '<title>Plain title</title>' +
        '<meta name="twitter:title" content="Twitter title">' +
        '<meta property="og:title" content="OG title">',
    );
    expect(parseHtmlMetadata(html, BASE).title).toBe('OG title');
  });

  it('falls back to og:title in name=, then twitter:title, then <title>', () => {
    expect(parseHtmlMetadata(page('<meta name="og:title" content="Name OG">'), BASE).title).toBe('Name OG');
    expect(parseHtmlMetadata(page('<meta property="twitter:title" content="Tw">'), BASE).title).toBe('Tw');
    expect(parseHtmlMetadata(page('<title> Only   title </title>'), BASE).title).toBe('Only title');
  });

  it('uses the first matching tag when a tag appears twice', () => {
    const html = page(
      '<meta property="og:title" content="First"><meta property="og:title" content="Second">',
    );
    expect(parseHtmlMetadata(html, BASE).title).toBe('First');
  });

  it('decodes HTML entities and keeps Vietnamese text', () => {
    const html = page(
      '<meta property="og:title" content="Nấu ăn &amp; Phở &quot;ngon&quot; &#8211; Tuổi Trẻ">',
    );
    expect(parseHtmlMetadata(html, BASE).title).toBe('Nấu ăn & Phở "ngon" – Tuổi Trẻ');
  });

  it('decodes entities inside <title>', () => {
    expect(parseHtmlMetadata(page('<title>A &amp; B &lt;3</title>'), BASE).title).toBe('A & B <3');
  });

  it('matches tag and attribute names case-insensitively', () => {
    const html = page('<META PROPERTY="og:title" CONTENT="Upper"><TITLE>T</TITLE>');
    expect(parseHtmlMetadata(html, BASE).title).toBe('Upper');
  });

  it('reads og:image and resolves relative URLs against the page URL', () => {
    const html = page('<meta property="og:image" content="/img/cover.jpg">');
    expect(parseHtmlMetadata(html, BASE).thumbnailUrl).toBe('https://example.com/img/cover.jpg');
  });

  it('falls back through og:image:secure_url and twitter:image', () => {
    expect(
      parseHtmlMetadata(page('<meta property="og:image:secure_url" content="https://cdn.example.com/a.png">'), BASE)
        .thumbnailUrl,
    ).toBe('https://cdn.example.com/a.png');
    expect(
      parseHtmlMetadata(page('<meta name="twitter:image" content="https://cdn.example.com/b.png">'), BASE)
        .thumbnailUrl,
    ).toBe('https://cdn.example.com/b.png');
  });

  it('ignores <title> text in the body when the head has one', () => {
    const html = page('<title>Head title</title>', '<svg><title>Icon</title></svg>');
    expect(parseHtmlMetadata(html, BASE).title).toBe('Head title');
  });

  it('does not treat a script containing a fake meta tag as metadata', () => {
    const html = page(
      '<script>var s = \'<meta property="og:title" content="Fake">\';</script><title>Real</title>',
    );
    expect(parseHtmlMetadata(html, BASE).title).toBe('Real');
  });

  it('returns nulls when there is no metadata', () => {
    expect(parseHtmlMetadata(page('', '<p>Hello</p>'), BASE)).toEqual({ title: null, thumbnailUrl: null });
  });

  it('handles truncated HTML without throwing', () => {
    const html = '<html><head><meta property="og:title" content="Cut off"><title>Unclosed';
    expect(parseHtmlMetadata(html, BASE).title).toBe('Cut off');
  });

  it('survives lone surrogate characters (parse5 GHSA-wp8c-jm64-5g84 input shape)', () => {
    const html = page('<title>Bad \uDC00\uD800 surrogate</title>') + '\uD800'.repeat(5000);
    expect(() => parseHtmlMetadata(html, BASE)).not.toThrow();
  });
});
