# Mock restoration and Wikipedia regression

## Causes verified in this workspace

- `config.ts`, `createMockSeed()` and `.env.example` selected `empty` by default. API-first
  correctly selected the mock repositories when CRUD bindings were absent, but those
  repositories were initialized with empty bookmark/notification arrays.
- All existing bookmark thumbnails were null. Two samples now reuse the existing bundled
  favicon as a data URI, so the sample preview requires no network or extra dependency.
- Seed personal notification IDs did not match generated reminder IDs. Initial reminder
  synchronization replaced their read flags. Seed IDs now match; synchronization preserves
  existing timestamps and read flags while keeping the bookmark association valid.
- No `.env`/`.env.local` was present, the process had no `EXPO_PUBLIC_METADATA_URL`, and
  `.env.example` left it blank. Thus no configured Metadata API request could be sent.
  Mock metadata returned null title, the original failure was discarded, and required-title
  validation blocked saving. This is **not evidence that Wikipedia lacks a title**.

## Fixes

- Default `demo` provides 6 bookmarks (all three statuses, YouTube/TikTok/Facebook/Web,
  alias/thumbnail/tag/reminder variations), 5 notifications (all three types, 3 unread,
  2 read), and the unchanged six Global Tags. Explicit `EXPO_PUBLIC_MOCK_DATASET=empty`
  still supports empty-state testing. No guessed CRUD endpoint is added.
- Metadata fallback includes the original error. The form distinguishes loading,
  metadata success/failure, validation errors and write errors. Save success still closes
  the modal only after repository acknowledgement, then Home displays the saved record.
- `getUrlFallbackTitle()` decodes the last meaningful path segment once, replaces `_`/`-`
  with spaces and rejects generic filenames, numeric IDs, hashes and malformed escapes.
  It never changes the stored URL or synthesizes a title from the hostname. Existing titles
  win on failure; a successful API title wins on metadata success. Fallback names are labeled
  in the form. Manual entry remains available via Sửa thông tin.
- Save validates a path-derived title too, so lookup failure or skipping lookup does not
  block a valid URL with a meaningful path. A root URL such as `example.com` still requires
  a manually supplied nonempty title. Alias, Tags, Status, Source, Thumbnail and Reminder
  survive metadata failure. Partial API responses without a title do not erase them.
- Normalization and the Metadata HTTP client were inspected and left unchanged: `URL`
  already handles Unicode correctly, JSON request encoding does not double-encode it,
  the endpoint remains `POST <base>/metadata`, and response/timeout/error parsing exists.

## Wikipedia and backend boundary

Input: `https://vi.wikipedia.org/wiki/Trang_Chính`

Normalized: `https://vi.wikipedia.org/wiki/Trang_Ch%C3%ADnh`

Decoding the path yields `/wiki/Trang_Chính`; normalizing again returns the identical URL.
Query parameters and fragment remain intact. The fallback display title is `Trang Chính`.
This is generic path handling, not a hardcoded Wikipedia title.

The supplied backend's `api/src/services/htmlExtractor.ts` already attempts OG title,
Twitter title, then HTML `<title>`. No frontend HTML scraping or backend modification was
introduced. Actual upstream extraction behavior remains unverified without a running
Metadata API base URL. Configure `EXPO_PUBLIC_METADATA_URL` with a server reachable from
Android and reload the app; `.env.example` itself does not configure a running Expo app.
See [Expo environment configuration](https://docs.expo.dev/guides/environment-variables/).

## Verification

- Temporary regression harness exercises the actual Home/Add component handlers with
  lightweight React Native stubs and actual repositories: seed counts, search/filter/sort,
  Detail/Edit, shared Tags, badge/read/all-read, Unread Count navigation, missing bookmark
  safety, mode round-trip, Unicode/query/fragment/idempotence, missing configuration,
  Wikipedia POST payload/success, network/422/504/missing-title fallback saves, scheme-less
  saving, manual titles and stale-request rejection. HTTP responses are injected, not real.
- Existing metadata harness covers URL validation, API parsing/status/timeout/cancellation,
  manual/Quick Save, draft retention and thumbnail/file handling.
- Temporary scripts: `%TEMP%/savecue-restore-check.cjs`, `%TEMP%/savecue-metadata-check.cjs`.
  They run with `node` from the repository; no new test framework/dependency is added.
- No live Metadata API success is claimed. No connected device was listed by `adb devices`;
  hook checks are not native rendering, gesture or keyboard tests.
- Results: 15 regression checks, 19 existing metadata checks, and 31 data-layer checks
  passed using mock transports/component hooks. TypeScript and targeted lint passed.
  Full lint still reports 7 pre-existing errors and 3 warnings; no lint rule was disabled.

## Files changed

`src/data/config.ts`, `src/data/mockSeed.ts`, `src/data/mockRepositories.ts`,
`src/data/source.ts`, `src/data/metadataRepository.ts`, `src/utils/bookmarkDraft.ts`,
`src/screens/AddBookmarkScreen.tsx`, `.env.example`, `docs/data-layer.md`,
`docs/metadata-integration.md`. Added: `src/utils/bookmarkTitle.ts` and this report.
HomeScreen, notification navigation, filters, tag management, reminder picker, and the
backend snapshots are not modified by this fix.
