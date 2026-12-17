# Data layer: backend-first, explicit mock fallback

## Current boundary

Only Metadata has an approved HTTP contract: `POST /metadata`. Bookmark, Global Tags,
Notification and Reminder CRUD do **not** have approved HTTP contracts. They currently
use in-memory repositories in the default mode. No CRUD endpoint is guessed, no request
is sent to a guessed route, and no SQLite/database or backend code is added.

`src/types/bookmark.ts` and `src/types/notification.ts` own domain models. The existing
`BookmarkCardData`, `BookmarkStatus` and `NewBookmarkData` exports remain compatible aliases.
`src/data/contracts.ts` describes application repository interfaces, **not wire DTOs**.
`src/data/repositoryBindings.ts` validates optional future implementations; these bound
adapters are **not implemented CRUD API repositories**. `apiBindings.ts` is intentionally
empty. Adding a base URL alone does not enable CRUD.

## Android Core review (before continuing the data-layer changes)

Reference: `SaveCue-Android-main` in the workspace. Reviewed `src/db/{types,database,migrations,schema}.ts`,
domain types/errors/normalize/urlParser/sourceDetector, repository interface/Fake/SQLite,
repository composition, bookmarksStore, metadata client, and decisions/proposals.

| Module | Existing implementation / input → output | Reuse decision |
| --- | --- | --- |
| Bookmark | `BookmarkRepository`, `FakeBookmarkRepository`, `SqliteBookmarkRepository`; URL/title/alias/tags → Core Bookmark; separate status/reminder updates | Reference the boundary and acknowledged-write pattern, not a drop-in implementation. Core lacks device files, contentType and custom thumbnail creation; also requires metadataStatus/updatedAt. Adapting only the existing methods would lose completed UI features. Keep one active UI repository implementation per source. |
| Tags | `allTags(): string[]`, `bookmark_tag` joins; normalized lowercase strings tied to bookmarks | No standalone Global Tags CRUD. Direct reuse would remove unused tags and change displayed case. Preserve existing `getNewTagError` and global-tag behavior in mock repository. |
| Notification | No matching repository, schema or notification service found in the supplied Core snapshot | Use the existing UI notification model and builders in MockNotificationRepository. Do not invent HTTP endpoints. |
| Reminder | `setReminder(id, epochMillis \| null): void` on Bookmark | Reuse the same embedded `remindAt` model. One BookmarkReminderRepository composes the selected Bookmark repository; no independent persistence or second reminder scheduler. |
| Metadata | `createHttpMetadataFetcher`, `POST /metadata` → URL/title/thumbnail/source | Retain the existing SaveCue_Self client, which already implements the same contract with stricter decoding, cancellation and whole-request timeout. Wrap in ApiMetadataRepository rather than copy a second client. |
| URL/source helpers | Core requires scheme, strips tracking/query fragments, rejects IPv6; source detector matches exact/subdomains | Keep the existing bare-domain/query-preserving normalizer. Reuse Core's domain rules and exact/subdomain matching in `bookmarkSource.ts`, adapted to that normalizer, including `fb.com`/`fb.me`. No unapproved URL canonicalization or tag-case changes. |

Both projects declare Expo 58 and React Native 0.88. Core SQLite composition also imports
`expo-sqlite`, `expo-crypto`, and the Core store uses Zustand. These dependencies are not
needed for this task and were not added. Core DB migration/schema remain untouched and
are **not** treated as an HTTP contract. A Local Repository is deliberately not enabled;
it requires a separate approved persistence decision. The supplied snapshots are not
runtime dependencies of this app.

## Configuration

Copy the desired variables from `.env.example` to `.env.local`, then restart/reload Expo.
All `EXPO_PUBLIC_*` values are public; never place secrets in them.

| Variable | Values / behavior |
| --- | --- |
| `EXPO_PUBLIC_DATA_SOURCE` | `api-first` (default), `mock-only`, `api-only`; invalid values produce a configuration error |
| `EXPO_PUBLIC_METADATA_URL` | Metadata server base URL, without `/metadata`; no hardcoded server |
| `EXPO_PUBLIC_API_URL` | Reserved base URL for future contract-backed CRUD adapters; currently no CRUD routes are registered |
| `EXPO_PUBLIC_MOCK_DATASET` | `demo` (default: 6 bookmarks, 5 notifications, 6 global tags), or explicit `empty` for empty-state testing |

`LibraryStore.setMode()` also supports runtime source changes for integration tests.
This does not add a user-facing setting. Mode changes clear displayed remote state and
invalidate old loads; the session mock store is preserved. Switching mode is rejected
while a write is pending. Mock changes are lost when the application process restarts.

## Selection and errors

- API-first tries the registered implementation; an absent binding is an internal
  `unimplemented` capability result, not a simulated HTTP failure. Default UI silently
  selects the mock repository. API-only shows the actual missing-contract/configuration
  limitation and never substitutes mock data.
- Successful empty lists are authoritative success/empty, never a fallback trigger.
- Read fallback: explicitly classified network, timeout, server (5xx), unimplemented (501).
- No fallback: 401/403, 400/422, 429, business errors (including 404/409), invalid responses,
  invalid configuration, cancellation, or unclassified exceptions.
- Resource state exposes `status`, `error`, `source`, `isUsingMock`; LoadingState,
  ErrorState and the existing EmptyState presentations stay distinct.
- Reads may retry API on reload before mock edits. After a mock write, related mock
  resources stay pinned for the session to avoid silently discarding edits on API recovery.
  There is no automatic upload, merge or offline sync. Explicit mode change resets selection.
- Each resource chooses independently. Linked tag operations require matching successful
  Bookmark/Tag sources. Notification IDs from a different source cannot open a bookmark
  with an accidentally matching ID.

## Writes and synchronization

UI → `useLibrary` / `LibraryStore` → selected repository. The Add modal uses the same
store's metadata method, never the HTTP client directly. Bookmark/tag/notification fixtures
live in `mockSeed.ts`, not screens. ComponentShowcase examples remain presentation fixtures.

Writes use the repository selected by a successful read. They **never fall back on write
failure**, including timeout/5xx where a server may already have committed. State updates
only after acknowledgement; failures preserve forms and display errors. A single pending
write guard prevents duplicate saves. Metadata failures do not erase the form or prevent
saving a valid manually completed bookmark.

Mock repositories share one in-memory MockDataStore. Tag rename/delete updates bookmark
references; reminder changes update personal notifications; read flags survive unchanged
reminder IDs. Status/reminder edits and statistics use confirmed bookmark state.

Future contract-backed bindings must decode real wire DTOs into domain models, classify
errors explicitly, and return server-confirmed results. Tag rename/delete must confirm the
associated bookmark-tag cascade before resolving. If the future contract cannot provide
that guarantee, revise the internal operation/result to reload authoritative relations;
do not fabricate success or assume a server endpoint. Reminder currently composes Bookmark
updates, matching Core's model; a separate reminder API needs an approved contract first.

## Metadata fallback

ApiMetadataRepository reuses `src/api/metadataApi.ts`. MockMetadataRepository returns only
a normalized URL and locally detected source, with **null title and thumbnail**, never
a fictional extracted title. The Add modal explicitly explains this fallback and preserves
existing title/thumbnail/alias/tags/status/reminder. The fallback result carries the original
error so the UI distinguishes an unconfigured API, connection failure, timeout and missing
metadata. If title is blank, a meaningful URL path can supply a clearly labeled fallback
title; this is not claimed as website metadata. API-only surfaces errors; API-first
only falls back for the error categories listed above. No per-keystroke requests are added.

## Validation scope

CRUD API behavior can only be tested using injected repository test doubles until contracts
and a server are supplied. Such tests validate selection, acknowledgement, error handling
and state transitions; they do **not** demonstrate working backend CRUD integration.
Native UI/drag/keyboard regression requires a connected Android device or emulator.

### Checks executed

- Temporary Node/TypeScript harness: 31 data-layer checks passed, including all three
  modes, valid empty results, missing contracts, network/timeout/500/501/503/504 fallback,
  400/401/403/404/409/422/429 rejection, malformed data, acknowledged/failed writes,
  Bookmark CRUD/status, Global Tags cascade, notification read/all-read, reminders,
  mixed-source guards, mock pinning, stale mode loads and adapted Core source rules.
- Existing temporary metadata/hook harness: 19 checks passed (mock transport, stale
  response cancellation, draft retention, local/remote thumbnail and file access errors).
- `npx tsc --noEmit`: passed. Android production bundle export: passed, 772 modules.
- Targeted new data-layer lint: passed. Full `npx expo lint` still reports 7 pre-existing
  errors and 3 warnings in BookmarkCard, ComponentShowcase, EditBookmarkScreen,
  HomeScreen and reminderService. No lint rules were disabled to hide these findings.
- No live CRUD/Metadata server verification: CRUD contracts and Metadata server URL
  are not supplied. `adb devices` listed no connected device; no native gesture/keyboard
  regression is claimed. Bundle export is not a device UI test.

The harnesses are temporary, not a newly introduced project test framework:
`%TEMP%/savecue-data-check.cjs` and `%TEMP%/savecue-metadata-check.cjs`.
Run them from this repository with `node` while those local files remain available.

## File inventory for this architecture task

- Added: `src/data/{contracts,config,errors,source,repositoryBindings,apiBindings,httpClient,
  mockSeed,mockRepositories,reminderRepository,metadataRepository,libraryStore}.ts`,
  `src/hooks/useLibrary.ts`, `src/utils/bookmarkSource.ts`, this document.

See [Mock restoration and Wikipedia regression](mock-metadata-fix.md) for the subsequent
default-seed fix, fallback-title behavior and current verification results.
- Updated: HomeScreen, AddBookmarkScreen, EditBookmarkScreen, BookmarkDetailScreen,
  TagManagementScreen, SettingsScreen; domain types for bookmark/notification;
  BookmarkCard and StatusBadge type re-exports; bookmarkDraft and metadataApi type imports;
  `.env.example`, README and metadata integration documentation.
- Existing loading/empty/error components, theme, reminder editor, picker/file services
  and dropdown gesture logic are reused. Reference repositories and their databases
  are not changed. Earlier uncommitted UI/metadata/formatting changes remain preserved.
