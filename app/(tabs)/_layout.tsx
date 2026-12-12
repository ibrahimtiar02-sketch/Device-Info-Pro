import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Slot, usePathname, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Settings, Star } from 'lucide-react-native';
import { HorizontalTabBar } from '@/components/HorizontalTabBar';
import { useAppTheme } from '@/hooks/useAppTheme';
import { MAIN_TABS } from '@/navigation/tabsConfig';
import { TabId } from '@/types/common';

export default function TabsLayout() {
  const { theme, dict } = useAppTheme();
  const pathname = usePathname();
  const router = useRouter();

  const currentSegment = pathname.split('/').pop() as TabId | undefined;
  const activeTab: TabId = MAIN_TABS.some((t) => t.id === currentSegment)
    ? (currentSegment as TabId)
    : 'dashboard';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.surface }]} edges={['top']}>
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.cardBorder,
          },
        ]}
      >
        <View>
          <Text style={[styles.brand, { color: theme.colors.textPrimary }]}>{dict.app.name}</Text>
          <Text style={[styles.tagline, { color: theme.colors.textSecondary }]}>
            {dict.app.tagline}
          </Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            accessibilityLabel={dict.menu.favorites}
            onPress={() => router.push('/favorites' as never)}
            style={[styles.iconBtn, { backgroundColor: theme.colors.surfaceElevated }]}
          >
            <Star size={18} color={theme.accent} />
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityLabel={dict.menu.search}
            onPress={() => router.push('/search' as never)}
            style={[styles.iconBtn, { backgroundColor: theme.colors.surfaceElevated }]}
          >
            <Search size={18} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityLabel={dict.menu.settings}
            onPress={() => router.push('/settings')}
            style={[styles.iconBtn, { backgroundColor: theme.colors.surfaceElevated }]}
          >
            <Settings size={18} color={theme.colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <HorizontalTabBar activeTab={activeTab} />

      <View style={[styles.content, { backgroundColor: theme.colors.background }]}>
        <Slot />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  brand: { fontSize: 18, fontWeight: '800', letterSpacing: 0.3 },
  tagline: { fontSize: 11 },
  actions: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 8, borderRadius: 10 },
  content: { flex: 1 },
});
