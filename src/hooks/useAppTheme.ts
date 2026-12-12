import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { getDictionary } from '@/localization/i18n';
import { buildTheme, resolveThemeMode } from '@/theme/theme';

export function useAppTheme() {
  const systemScheme = useColorScheme();
  const themeMode = useSettingsStore((s) => s.themeMode);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const language = useSettingsStore((s) => s.language);

  const theme = useMemo(() => {
    const resolved = resolveThemeMode(themeMode, systemScheme);
    return buildTheme(resolved, accentColor);
  }, [themeMode, systemScheme, accentColor]);

  const dict = useMemo(() => getDictionary(language), [language]);
  const isRtl = language === 'ar';

  return { theme, dict, language, isRtl };
}
