# Contributing to Device Info Pro

Thank you for contributing to **Device Info Pro**.

## Architectural Rules

1. **No Mock Data**: Every hardware, system, battery, sensor, and diagnostic value must come from official Android SDK APIs or explicit user interaction.
2. **Respect Android Restrictions**: Always surface accurate availability states (`RestrictedByAndroid`, `NotSupported`, `PermissionRequired`) rather than guessing values.
3. **Config Plugins**: Never make manual edits to generated `/android` files; use `plugins/withDeviceInfoPro.js` for persistent manifest or Gradle changes.
4. **Tests & Checks**: Run `npm run typecheck`, `npm run lint`, and `npm test` before opening a pull request.
