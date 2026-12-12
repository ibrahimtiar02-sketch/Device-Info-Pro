# Device Info Pro

Professional Android Device Information, Diagnostics & Hardware Monitoring Platform built with **React Native**, **Expo SDK 54**, **TypeScript**, **Kotlin (Expo Modules API)**, and **SQLite**.

## Architecture

- **UI Layer** (`src/screens`, `src/components`, `src/theme`, `src/localization`): Material-inspired design system, Light/Dark/System themes, full Arabic (RTL) & English (LTR) localization, 20-tab navigation + Global Search + Favorites.
- **Application Layer** (`src/features`, `src/hooks`, `src/services`): State management (Zustand), async data fetching (React Query), 20-Test Diagnostic Engine, Live Monitoring Center, and PDF/TXT Report Generator.
- **Domain Layer** (`src/models`, `src/types`, `src/utils`): Strict typed contracts with explicit availability states (`Available`, `NotAvailable`, `NotSupported`, `PermissionRequired`, `RestrictedByAndroid`, `TemporarilyUnavailable`, `MeasurementUnsupported`).
- **Data Layer** (`src/database`, `src/repositories`): SQLite with migrations, indexes, foreign keys, and automatic data retention cleanup.
- **Native Android Layer** (`modules/device-info/android`): Kotlin native module (`DeviceInfoProModule`) using Expo Modules API and official Android SDK APIs (API 26–35+).

## Prerequisites

- Node.js >= 18.18 (Node 20 LTS recommended)
- JDK 17
- Android SDK (API 26–35) for local builds, or an Expo account (`expo.dev`) for EAS Build

## Setup & Lockfile Generation

```bash
# Install dependencies and generate package-lock.json
npm install

# Run checks & unit tests
npm run typecheck
npm run lint
npm test
```

## Linking EAS & Building

```bash
npm install -g eas-cli
eas login

# Link this project to a real EAS projectId in app.config.ts
eas init

# Development Client APK
eas build --profile development --platform android

# Standalone Preview APK
eas build --profile preview --platform android

# Production AAB (Google Play)
eas build --profile production --platform android
```

## Local Prebuild (with Android SDK)

```bash
npx expo prebuild --platform android
npx expo run:android
```
