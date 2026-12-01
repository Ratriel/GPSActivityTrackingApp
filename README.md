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
```
Prerequisites:

Node.js (LTS) and npm

Xcode & iOS Simulator (for iOS / Apple MapKit development)

Expo CLI (npx expo)

Getting Started
```text
Bash
cd apps/mobile
npm install
cp .env.example .env
npx expo start
```
Quality Checks
Run inside apps/mobile:

Getting Started
```text
Bash
npm run typecheck
npm run lint
```
