# Changelog

All notable changes to **Device Info Pro** will be documented in this file.

## [1.0.0] - 2026-12-12
### Added
- **Phase 1 (Foundation)**: Modular 5-layer architecture, Expo SDK 54 + React Native 0.81 + TypeScript strict mode, Expo Dev Client, `eas.json`, Config Plugin (`plugins/withDeviceInfoPro.js`), SQLite 9-table schema with migrations and retention cleanup, Light/Dark/System themes + Accent Colors, Arabic (RTL) & English (LTR) localization, GitHub Actions CI.
- **Phase 2 (Core Device Info)**: Real Android SDK Kotlin providers for Dashboard, Device, System, CPU, GPU (EGL14/OpenGL ES + Vulkan), RAM (`ActivityManager.MemoryInfo`), Storage (`StatFs`/`StorageManager` + 4 MB safe benchmark), and Display (`DisplayMetrics`/`Display.Mode`/HDR/WCG).
- **Phase 3 (Hardware & Connectivity)**: Battery & Charging Power Monitor (`W = V × A` with microamp/millivolt normalization and SQLite session history), Location, Network (with explicit reachability & External IP test), Camera2, Sensors (live stream + lifecycle cleanup), Audio, Wireless (Wi-Fi/Bluetooth/NFC/USB), and Security & Privacy.
- **Phase 4 (Apps & Tools)**: Package-visibility-compliant Apps explorer, 15 practical tools (including native Flashlight, Stopwatch, Unit Converter, Clipboard), Live Monitoring Center, Global Search, and Favorites.
- **Phase 5 (Diagnostic Center)**: Unified Test Engine with 20 real interactive and automated hardware tests persisted in SQLite.
- **Phase 6 (Reports & History)**: Full & Quick PDF/TXT report generation, Share, Copy, Search/Filter, Delete with confirmation, and Device Snapshot Comparison.
- **Phase 7 (Optimization & Governance)**: `AppState` background polling pause & sensor stop, About, Privacy Policy, Permissions Manager, `CONTRIBUTING.md`.
- **Phase 8 (Final QA & Release)**: Full structural project audit, `v1.0.0` release tag, and complete ZIP archive.
