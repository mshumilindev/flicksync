# FlickSync

FlickSync is a React + Firebase media companion for tracking movies, TV series, games, actors, friends' picks, release calendars, and personal watch/play progress in one place.

The codebase is structured as a portfolio-grade frontend application: feature modules own domain API/query logic, shared UI stays reusable, Firebase handles auth/storage/persistence, and TanStack Query/Router keep navigation and async state predictable.

## Highlights

- Multi-provider discovery across TMDB, RAWG, and optional OMDB ratings.
- Personal library with favourites, wishlist, abandoned items, rewatch/replay counts, TV season and episode progress.
- Actor pages and favourite actors.
- Friends, friend requests, shared libraries, notifications, and push subscription support.
- Release calendar and wishlist auto-promotion when an item becomes available.
- i18n support across many locales with browser/profile language sync.
- Lazy-routed pages, manual vendor chunking, cached catalog queries, and optimized media assets.
- Local-only diagnostics assistant for development without shipping devtools in the normal production path.

## Tech Stack

- React 19, TypeScript, Vite
- TanStack Router and TanStack Query
- Zustand for local client state
- Firebase Auth, Firestore, Storage, Cloud Functions
- Material UI and Emotion
- i18next/react-i18next

## Architecture

```text
src/
  app/          app providers, router, layout, error boundary
  features/     auth, discover, library, social, actors domain modules
  lib/          Firebase, query client, Zustand stores
  pages/        route-level screens, lazy-loaded by TanStack Router
  shared/       theme, i18n, reusable UI, dev-only diagnostics
```

The app follows a pragmatic feature-first structure:

- `features/*/api.ts` contains external service and persistence operations.
- `features/*/queries.ts` wraps those operations in TanStack Query hooks and prefetch helpers.
- `features/library/progress.ts` keeps season/episode progress rules pure and testable.
- `shared/ui` contains reusable visual building blocks and cross-page controls.
- `app/router` owns route declarations and app-level layout behavior.

## Environment

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Required for Firebase:

```bash
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Catalog integrations:

```bash
VITE_TMDB_API_KEY=
VITE_RAWG_API_KEY=
VITE_OMDB_API_KEY=
VITE_WEB_PUSH_PUBLIC_KEY=
```

For a public production deployment, keep provider secrets behind Cloud Functions or another backend proxy. The `VITE_*` catalog keys are convenient for demos and local portfolio review, but client-side keys are visible by design.

## Scripts

```bash
npm install
npm run dev
npm run lint
npm test
npm run build
npm run preview
```

## Firebase

- Firestore rules live in `firestore.rules`.
- Hosting/function config lives in `firebase.json`.
- Scheduled wishlist release sync lives in `functions/index.js`.

The scheduled function expects runtime environment values for:

```bash
TMDB_API_KEY=
RAWG_API_KEY=
WEB_PUSH_SUBJECT=
WEB_PUSH_PUBLIC_KEY=
WEB_PUSH_PRIVATE_KEY=
```

## Development Notes

- The dev diagnostics endpoint is mounted only by the Vite dev server at `/__flicksync/dev-diagnostics`.
- The diagnostics UI is dynamically imported only in local debug mode.
- Audio uses an optimized soundtrack asset and loads with `preload="none"`.
- Build output is chunked by major vendor groups to make bundle review easier.

## Current Quality Bar

Validated locally:

- `npm run lint`
- `npm test`
- `npm run build`
- `npm audit` with 0 vulnerabilities after dependency install

Recommended next hardening pass:

- Move catalog provider calls behind Cloud Functions for a production deployment.
- Continue splitting the large discovery API module into provider clients and mappers.
