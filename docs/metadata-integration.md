# Metadata and thumbnails

Metadata now flows through `ApiMetadataRepository` and the shared data-source policy.
See [Data layer](data-layer.md) for API-first/mock-only/API-only modes and explicit fallback.
Mock metadata never pretends to extract a title. When metadata fails or omits title, a
blank title can use a meaningful decoded URL path, explicitly labeled as a fallback.
Existing nonempty title and other draft fields remain unchanged on failure.

## Configuration and boundary

Set `EXPO_PUBLIC_METADATA_URL` in `.env.local` to the reachable server **base URL**, without `/metadata`. `.env.example` intentionally contains no server address. Restart/reload Expo after configuration changes. This public variable is bundled into the app; do not put credentials in it. See [Expo environment variables](https://docs.expo.dev/guides/environment-variables/).

On an Android device, the server must be reachable from that device, not just from the development computer. For an emulator, use an appropriate host address or an explicitly configured `adb reverse` port. Prefer HTTPS outside local development. No native network security configuration is changed by this task.

`src/api/metadataApi.ts` sends `POST <base>/metadata` with JSON `{ "url": "<normalized HTTP(S) URL>" }`. It follows the existing backend's `api/src/types/metadata.ts`: `url`, nullable `title`, nullable `thumbnailUrl`, and `source` (`web`, `youtube`, `tiktok`, `facebook`). An absent thumbnail is also treated as no image. Missing titles are surfaced for manual entry; they are never synthesized from the domain. Unknown sources, malformed JSON and invalid response URLs are errors.

HTTP 400, 422, 429 and 504 have localized messages. Other status codes, configuration errors, network errors and a 15-second timeout are handled separately. Timeout covers response-body reading too. No automatic retries or per-keystroke calls occur. The lookup button and keyboard submit request metadata; the error action retries explicitly.

Changing the content URL aborts the current request and invalidates its generation. Closing/unmounting cancels too. Even a late response from a transport ignoring cancellation cannot overwrite the new URL's draft. Alias, tags, status and reminder are untouched by metadata updates. A successful nonempty API title replaces the original-title field, not Alias.

API-first can select mock metadata for missing configuration or unavailable service, but
returns the original failure to the UI. Mock-only explicitly says no metadata request was
sent. Valid URL bookmarks can save with a meaningful path-derived or manually entered
title; root URLs without a meaningful path still need manual title entry. Bookmark/tag
persistence remains in-memory repositories, not the metadata service. No backend files
or contracts were modified. See [Regression report](mock-metadata-fix.md).

## URL and thumbnail behavior

- `normalizeUrl` trims outer whitespace, adds HTTPS to bare domains, canonicalizes through `URL`, and validates DNS labels. Whitespace inside the URL, credentials, single-word hosts, ambiguous numeric hosts and non-HTTP(S) schemes are rejected rather than repaired into unrelated URLs. Canonical IPv4 and bracketed IPv6 URL syntax is accepted; the existing backend remains responsible for public-IP/SSRF checks.
- Content is still exactly one URL or local file. Thumbnail selection never changes that content selection.
- API thumbnails are defaults. An explicit custom thumbnail (including removing the image) survives metadata refreshes. Changing content clears only automatic thumbnails.
- Device thumbnails reuse the existing system picker filtered to images with `copyToCacheDirectory: false`; only the original URI is stored. This deliberately avoids image-picker paths that import/cache a new copy. See [Expo DocumentPicker](https://docs.expo.dev/versions/v58.0.0/sdk/document-picker/).
- A remote image is applied using **Dùng ảnh này** after URL validation; it is not saved as a local copy. Pending URL edits must be applied or closed before saving.
- The existing `BookmarkCardData.thumbnailUrl` string/null contract is unchanged. Remote image loading errors show a retryable ErrorState. Local thumbnails are read-checked before saving and when opening Detail, including the case where provider metadata remains after file deletion. Removing/replacing a failed thumbnail does not remove the bookmark's main content.
- File access can depend on the document provider and retained permissions. Failure is surfaced; no silent file copying is used as a workaround.

## Validation

- `npx tsc --noEmit`: passes. The two imported reference projects are excluded from the app's TS/lint scope, not edited or typechecked as app code. The pre-existing ComponentShowcase exclusion is unchanged.
- Targeted ESLint for the API, normalization, draft helpers, content service, Add and Detail: passes. Full `npx expo lint` reports existing issues outside the task (8 errors, 5 warnings in BookmarkCard, ComponentShowcase, Edit, Home and reminderService).
- A temporary Node harness with mocked fetch, React hooks and device modules ran 19 checks: normalization/rejection; POST contract; nullable title/no thumbnail; HTTP 400/422/429/504; network, invalid JSON and configuration errors; request/body timeout; cancellation; manual/quick initialization; no calls while typing; preservation of alias/tags/status/reminder; stale responses; manual save after failure; original local URI/no copy; remote validation/loading error; custom thumbnail preservation; mutually exclusive content; and deleted-file read errors. These are mocked checks, not a live backend or native component-renderer suite. No test dependency was added.
- Android emulator smoke checks passed: FAB opens an empty modal; bare-domain input normalizes; missing API configuration displays a retryable error; manual title plus Alias and two selected tags save successfully; Home prepends the bookmark and updates total/unread counts; footer stays above the keyboard; invalid remote-image URL displays ErrorState; local thumbnail picker/preview/save/Detail work; deleting the original test image then reopening Detail displays a retryable thumbnail error while retaining title, Alias, tags and content. Screenshots were inspected for keyboard/footer and local-image Detail.
- No deployed Metadata API URL was provided/configured, so successful extraction against the real backend remains an integration check for the backend environment. Remote-image success/loading failures and Quick Save were covered by the mock harness, not a full native regression run.

Before release, connect the existing server and exercise a real public page, a page without an image, upstream failures/rate limits, and thumbnails on the target device's document providers. Recheck Home dropdown/drag, notifications, Edit and reminder flows on device; those implementations were not refactored here.
