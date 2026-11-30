# GPS Activity Tracking App

Mobile application for recording, storing, visualizing, and managing personal sports activities (Running, Walking, Hiking, Cycling) using smartphone GPS.

## Repository Structure

```text
GPSActivityTrackingApp/
├── apps/
│   └── mobile/          # React Native + Expo + TypeScript + Expo Router app
├── firebase/            # Firestore/Storage security rules and Admin SDK scripts
└── docs/
    └── architecture.md  # Architectural decisions and Phase 1 design rules

Prerequisites
Node.js (LTS) and npm

Xcode & iOS Simulator (for iOS / Apple MapKit development)

Expo CLI (npx expo)

Getting Started
Bash
cd apps/mobile
npm install
cp .env.example .env
npx expo start
Quality Checks
Run inside apps/mobile:

Bash
npm run typecheck
npm run lint

#### B) `docs/architecture.md` (en `~/dev/GPSActivityTrackingApp/docs/architecture.md`)

```markdown
# Phase 1 Architecture & Design Principles

## 1. Core Boundaries

- **GPS Calculation Engine vs. Map Provider:** All distance, duration, moving time, pace, speed, and elevation calculations live in pure TypeScript modules independent of Apple MapKit or any map UI library.
- **Raw GPS Samples vs. Calculated Metrics:** Original GPS coordinates (`latitude`, `longitude`, `timestamp`, `altitude`, `horizontalAccuracy`, `verticalAccuracy`, `speed`, `heading`) are preserved untouched alongside derived activity summaries so routes can be accurately reconstructed across devices.
- **Offline-First Recording:** Active GPS tracking writes locally without requiring network connectivity. Cloud synchronization reconciles completed or updated activities idempotently using deterministic `activity_id` keys to prevent duplicates.

## 2. Mobile Layering (`apps/mobile/src`)

- `src/types/`: Domain models (`GpsSample`, `ActivityMetrics`, `ActivityRecord`, `SportType`, `TrackingState`).
- `src/features/tracking/`: Active session state machine (`idle`, `recording`, `paused`, `completed`), GPS sampling adapters, and pure metric calculators.
- `src/features/activities/`: Local persistence, activity history list, detail view models, and sync queue interfaces.
- `src/features/map/`: Map rendering abstractions (Apple MapKit on iOS) consuming normalized route coordinates.
- `src/features/auth/` & `src/features/settings/`: Authentication state, privacy disclosures, and full account deletion workflows.
- `src/components/`: Reusable, domain-agnostic UI primitives.

## 3. Data & Security Model

- Cloud path convention: `users/{user_uid}/profile` and `users/{user_uid}/activities/{activity_id}`.
- Strict per-user isolation enforced via Firebase Security Rules.
- No private keys or service credentials bundled in the mobile client.
- Account deletion removes Auth credentials, user profile, activity documents, and stored GPS route files, handling partial failures gracefully.