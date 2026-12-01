# AGENTS.md — GPS Activity Tracking App (`apps/mobile`)

## 1. Project Scope & Current Phase
Mobile application for recording, storing, visualizing, and managing personal GPS sports activities (**Phase 1 — UI, Types & Local Mock Architecture**).
- **App location:** `apps/mobile` within a monorepo, built with **Expo**, **React Native**, **TypeScript (`strict: true`)**, and **Expo Router**.
- **Supported sports:** `running`, `walking`, `hiking`, `cycling`.
- **Current iteration constraints (DO NOT integrate yet):**
  - Do **not** integrate Firebase (Authentication, Cloud Firestore, Firebase Storage, Firebase Admin SDK).
  - Do **not** integrate live `expo-location` hardware tracking or persistent on-disk storage yet.
  - Keep everything working cleanly with local state and well-typed mock data to validate UI flows, visual states, and architecture boundaries.

## 2. Mandatory Architecture Rules

### GPS Data & Metrics Separation
In `apps/mobile/src/types/activity.ts`, keep raw GPS samples, computed metrics, and activity records clearly separated:
- `SportType`: `'running' | 'walking' | 'hiking' | 'cycling'`
- `GpsSample`:
  - `latitude: number`
  - `longitude: number`
  - `timestamp: number`
  - `altitude: number | null`
  - `horizontalAccuracy: number | null`
  - `verticalAccuracy: number | null`
  - `speed: number | null`
  - `heading: number | null`
- `ActivityMetrics`:
  - `distanceMeters: number`
  - `elapsedDurationSec: number`
  - `movingDurationSec: number`
  - `averagePaceSecPerKm: number | null`
  - `averageSpeedMps: number`
  - `elevationGainMeters: number`
- `ActivityRecord`:
  - `id: string`
  - `sportType: SportType`
  - `startedAt: number`
  - `endedAt: number | null`
  - `metrics: ActivityMetrics`
  - `samples: GpsSample[]`
  - `syncStatus: 'synced' | 'pending'`

Do not conflate raw GPS samples with derived metrics, and keep GPS metric calculations independent from map providers.

### Map Provider Decoupling
- Route rendering must go through `apps/mobile/src/components/map/RouteMapView.tsx`.
- Required props: `samples: GpsSample[]` and `mode: 'live' | 'summary'`.
- When native map SDKs or Apple MapKit are not wired up yet, render a clean visual route view from `samples` (such as an SVG route path with start/end markers and empty-state handling) acting as a single integration boundary for Apple MapKit on iOS.

### Pure Formatting Utilities
- Keep formatting in `apps/mobile/src/utils/formatters.ts` pure, deterministic, and decoupled from UI/map components:
  - Distance (`km`)
  - Pace (`min/km`, safely handling `null` or zero speed without `NaN` or `Infinity`)
  - Speed (`km/h`)
  - Duration (`hh:mm:ss`)
  - Elevation gain (`m`)

## 3. Target File Structure
Maintain and align work with these files:
- `apps/mobile/src/types/activity.ts`
- `apps/mobile/src/data/mockActivities.ts`
- `apps/mobile/src/utils/formatters.ts`
- `apps/mobile/src/components/map/RouteMapView.tsx`
- `apps/mobile/src/components/tracking/SportSelector.tsx`
- `apps/mobile/src/components/tracking/MetricsGrid.tsx`
- `apps/mobile/src/components/tracking/TrackingControls.tsx` (`idle`, `recording`, `paused` states with Start, Pause, Resume, and Finish actions)
- `apps/mobile/app/(tabs)/_layout.tsx` (Record, History, Profile tabs)
- `apps/mobile/app/(tabs)/index.tsx` (live recording screen using local state, sport selection, route preview, metrics, and controls)
- `apps/mobile/app/(tabs)/history.tsx` (mock activity list with sport filtering and navigation to `/activity/[id]`)
- `apps/mobile/app/(tabs)/profile.tsx` (placeholder profile, location permissions/privacy disclosure, and account deletion confirmation UI)
- `apps/mobile/app/activity/[id].tsx` (activity detail view with `RouteMapView` in `summary` mode, `MetricsGrid`, and GPS sample summary)

## 4. Coding, Privacy & UI Standards
- **Strict TypeScript:** Keep `strict: true` clean; avoid `any` unless strictly justified and narrowed safely.
- **UI & state coverage:** Handle `idle`, `recording`, and `paused` states cleanly, along with empty states and destructive confirmation flows (such as account deletion).
- **Privacy & security:** Treat GPS coordinates as sensitive personal data. Never embed secrets, API keys, or sensitive identifiers in client code.

## 5. Agent Boundaries & Completion Checklist
- Do **not** install packages or modify native/config files (`ios/`, `android/`, `app.json`, `app.config.*`) unless explicitly requested.
- Do **not** introduce Firebase SDKs or live `expo-location` in this phase.
- Before finishing any task:
  1. Run type-checking (`tsc --noEmit`) and linting if configured.
  2. List all created or updated files.
  3. Note any assumptions, mock limitations, and remaining items for later phases (real GPS, cloud sync, and full account/data deletion).
