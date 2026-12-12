const { withAndroidManifest } = require('expo/config-plugins');

/**
 * Persistent Expo Config Plugin for Device Info Pro.
 * Ensures RTL support and Android 11+ Package Visibility <queries>
 * survive every `npx expo prebuild` run.
 */
function withDeviceInfoPro(config) {
  return withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults.manifest;

    // Ensure application supports RTL for Arabic layout
    const application = manifest.application?.[0];
    if (application && application.$) {
      application.$['android:supportsRtl'] = 'true';
    }

    // Add <queries> for standard launchable apps (respecting Android 11+ Package Visibility)
    if (!manifest.queries) {
      manifest.queries = [];
    }

    const hasMainLauncherQuery = manifest.queries.some((q) =>
      q.intent?.some(
        (intent) =>
          intent.action?.[0]?.$?.['android:name'] === 'android.intent.action.MAIN'
      )
    );

    if (!hasMainLauncherQuery) {
      manifest.queries.push({
        intent: [
          {
            action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
            category: [{ $: { 'android:name': 'android.intent.category.LAUNCHER' } }],
          },
        ],
      });
    }

    return modConfig;
  });
}

module.exports = withDeviceInfoPro;
