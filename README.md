# SaveCue

**Save Smarter. Find Faster. Revisit What Matters.**

SaveCue is an Android application designed to help users save, organize, search, and revisit content from multiple platforms, including Facebook, YouTube, TikTok, and web browsers.

The project focuses on addressing the common problem of saving useful content but forgetting to revisit it.

## Project Overview

SaveCue provides a centralized solution for managing saved content through Android's native sharing capabilities.

### Core Features

- **Quick Saving:** Save URLs, images, and files using Android Share Intent.
- **Content Organization:** Manage saved content with aliases, tags, and viewing statuses.
- **Search & Filter:** Find content using titles, filenames, aliases, tags, or statuses.
- **Reminder Notifications:** Receive reminders about unfinished content.
- **Content Revisit:** Reopen saved content in supported source applications.

## Repositories

| Repository | Contents | Notes |
|---|---|---|
| [SaveCue](https://github.com/SaveCue-Team/SaveCue) (this repo) | Project documentation, Wiki, evaluation evidence, **backend web service in [`api/`](api/)** | Start here |
| [SaveCue-Android](https://github.com/SaveCue-Team/SaveCue-Android) | **Android application** (React Native + Expo), app CI, APK releases | Main app repository |
| [SaveCue-LandingPage](https://github.com/SaveCue-Team/SaveCue-LandingPage) | Product landing page | |
| [SaveCueAPI](https://github.com/SaveCue-Team/SaveCueAPI) | `/bookmarks` demo API from Assignment 2 | Not used by the A3 app |

## Deliverables

| Deliverable | Link |
|---|---|
| Android APK (latest release) | [Latest release (APK)](https://github.com/SaveCue-Team/SaveCue-Android/releases/latest) ([all releases](https://github.com/SaveCue-Team/SaveCue-Android/releases)) |
| Backend `/metadata` API | `https://savecue-metadata.onrender.com` (health check: [`/health`](https://savecue-metadata.onrender.com/health)) |
| Landing page | [savecue-team.github.io/SaveCue-LandingPage](https://savecue-team.github.io/SaveCue-LandingPage/) |
| Poster A0 | [SaveCue_Poster_A0_v2.pdf](https://drive.google.com/file/d/1jMYD-mBDtI4ppfXp1bddFdgL_cZwuenh/view?usp=sharing) |
| Technical decisions | [docs/decisions.md](docs/decisions.md) |

## Backend Web Service (`api/`)

`POST /metadata` returns the title, thumbnail and source of a URL so the app can display saved links. The app works offline without it: bookmarks are saved locally first and metadata is fetched later. API contract: [docs/decisions.md § 6](docs/decisions.md).

Stack: Node.js 22, TypeScript, Fastify, Vitest. Includes SSRF protection, rate limiting (30 requests/minute per IP), response caching, and timeouts.

```bash
cd api
npm ci
npm run dev        # http://localhost:3000, auto-reload
npm test           # unit and route tests
npm run build && npm start   # production build
```

Deployment: [Render](https://render.com) Blueprint in [`render.yaml`](render.yaml) (free plan, Singapore). Configuration via environment variables, see [`api/src/config.ts`](api/src/config.ts).

CI: [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs typecheck and tests on every pull request to `main`.

## Project Documentation

All project documentation is maintained in the [SaveCue GitHub Wiki](https://github.com/SaveCue-Team/SaveCue/wiki).

| Section | Documentation |
|---|---|
| Project Direction | [Project Direction](https://github.com/SaveCue-Team/SaveCue/wiki/Project-Direction) |
| Mobile Product Rationale | [Mobile Product Rationale](https://github.com/SaveCue-Team/SaveCue/wiki/Mobile-Product-Rationale) |
| Critical Assumptions | [Critical Assumptions](https://github.com/SaveCue-Team/SaveCue/wiki/Critical-Assumptions) |
| Evidence Plan | [Evidence Plan](https://github.com/SaveCue-Team/SaveCue/wiki/Evidence-Plan) |
| User / Market Research | [User Market Research](https://github.com/SaveCue-Team/SaveCue/wiki/User-Market-Research) |
| Existing Solutions & Alternatives | [Existing Solutions](https://github.com/SaveCue-Team/SaveCue/wiki/Existing-Solutions) |
| Evidence Evaluation & Decisions | [Evidence Evaluation](https://github.com/SaveCue-Team/SaveCue/wiki/Evidence-Evaluation) |
| Business Canvas | [Business Canvas](https://github.com/SaveCue-Team/SaveCue/wiki/Business-Canvas) |
| Impact–Effort Matrix | [Impact–Effort Matrix](https://github.com/SaveCue-Team/SaveCue/wiki/Impact-Effort-Matrix) |
| MVP Scope | [MVP Scope](https://github.com/SaveCue-Team/SaveCue/wiki/MVP-Scope) |
| User Stories | [User Stories](https://github.com/SaveCue-Team/SaveCue/wiki/User-Stories) |
| Critical User Flows | [Critical User Flows](https://github.com/SaveCue-Team/SaveCue/wiki/Critical-User-Flows) |
| Project Plan | [Project Plan](https://github.com/SaveCue-Team/SaveCue/wiki/Project-Plan) |
| Traceability | [Traceability](https://github.com/SaveCue-Team/SaveCue/wiki/Traceability) |
| Testing & Evaluation | [Test report](evaluation/test-report.md) · [User testing](evaluation/user-testing/summary.md) · [Improvements](evaluation/improvements.md) |
| AI Assistance | [AI_ASSISTANCE.md](AI_ASSISTANCE.md) |

## User Research

The initial research collected **47 survey responses** to investigate users' content-saving habits, difficulties retrieving saved information, and interest in a centralized content management solution.

The findings are used to inform product decisions, validate critical assumptions, and prioritize MVP features.

**Research Evidence:** [Survey Summary](research/survey-summary.md)

The original survey responses are not publicly shared because they may contain participants' personal contact information.

## MVP Scope

The initial Android MVP focuses on four main capabilities:

1. Saving content from external applications.
2. Organizing and searching saved content.
3. Tracking content viewing status.
4. Reminding users to revisit unfinished content.

Advanced capabilities such as AI summarization, OCR, full-text search, and multi-device synchronization are excluded from the initial MVP.

## Project Management

Development activities are managed through GitHub Issues, Milestones, and Projects.

| Resource | Link |
|---|---|
| GitHub Organization | [SaveCue-Team](https://github.com/SaveCue-Team) |
| Repository | [SaveCue](https://github.com/SaveCue-Team/SaveCue) |
| Project Board | [Organization Projects](https://github.com/orgs/SaveCue-Team/projects/2/views/1) |
| GitHub Issues | [Issues & Backlog](https://github.com/SaveCue-Team/SaveCue/issues) |
| Milestones | [Development Milestones](https://github.com/SaveCue-Team/SaveCue/milestones) |
| Project Wiki | [Documentation](https://github.com/SaveCue-Team/SaveCue/wiki) |

### Development Workflow

Backlog → To Do → In Progress → Review → Done

### Development Milestones

| Milestone | Focus |
|---|---|
| M0 — Project Planning & Setup | Project requirements, documentation, and planning |
| M1 — UX Foundation | User experience and navigation design |
| M2 — Core Saving | Android Share Intent and local data storage |
| M3 — Content Organization | Content management, search, and retrieval |
| M4 — Reminder & Revisit | Reminder notifications and settings |
| M5 — Testing & Validation | MVP testing and user validation |

## Technology Direction

- **Platform:** Android (React Native + Expo, TypeScript)
- **Storage:** Local-first, SQLite on device
- **Integration:** Android Share Intent
- **Notifications:** Local scheduled notifications
- **Backend:** Node.js `/metadata` web service (see above)
- **Monitoring:** Firebase Analytics and Crashlytics

Full list of technical decisions and their rationale: [docs/decisions.md](docs/decisions.md).

## Project Status

**Current Phase:** M5: Testing & Validation (Assignment 3)

---

**SaveCue — Turn saved content into useful knowledge.**
