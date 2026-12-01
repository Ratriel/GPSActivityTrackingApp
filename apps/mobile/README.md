# Mobile App (`apps/mobile`)

React Native, Expo, TypeScript, and Expo Router mobile client for the GPS Activity Tracking App (**Phase 1 — UI, Types & Local Mock Architecture**).

## Current Scope (Phase 1)
- Supports `running`, `walking`, `hiking`, and `cycling` UI flows.
- Uses local state and mock datasets (`src/data/mockActivities.ts`) to validate screens, navigation, route visualization, and metric formatting.
- Firebase (`Auth`, `Firestore`, `Storage`, `Admin SDK`), live `expo-location` tracking, and persistent on-disk storage are deferred to later phases.

## Project Layout

```text
apps/mobile/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx    # Record, History, and Profile tab navigation
│   │   ├── index.tsx      # Live recording screen (local state)
│   │   ├── history.tsx    # Activity history list and sport filter
│   │   └── profile.tsx    # Placeholder profile, privacy/location notes, account deletion UI
│   └── activity/
│       └── [id].tsx       # Activity detail view (route, metrics, GPS sample summary)
└── src/
    ├── components/
    │   ├── map/
    │   │   └── RouteMapView.tsx
    │   └── tracking/
    │       ├── MetricsGrid.tsx
    │       ├── SportSelector.tsx
    │       └── TrackingControls.tsx
    ├── data/
    │   └── mockActivities.ts
    ├── types/
    │   └── activity.ts
    └── utils/
        └── formatters.ts
```

Architecture Notes
GPS vs. metrics separation: Raw GpsSample points, computed ActivityMetrics, and ActivityRecord entries are kept distinct in src/types/activity.ts.

Map abstraction: RouteMapView.tsx accepts samples and mode ('live' | 'summary') so Apple MapKit / native map integration stays isolated behind one component boundary.

Pure formatters: Distance (km), pace (min/km), speed (km/h), duration (hh:mm:ss), and elevation (m) live as pure helpers in src/utils/formatters.ts.

Running & Checks
See the root README.md for prerequisites and setup (npm install, cp .env.example .env, npx expo start). Inside apps/mobile, run:
```text
npm run typecheck
npm run lint
```

Related Docs:
AGENTS.md — Agent conventions, boundaries, and task checklist.

../../docs/architecture.md — System architecture and Phase 1 design rules.

../../firebase/ — Security rules and backend scripts for upcoming phases.
