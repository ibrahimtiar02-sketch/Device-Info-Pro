import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/hooks/useAppTheme';
import { MAIN_TABS } from '@/navigation/tabsConfig';
import { TOOLS_CATALOG } from '@/screens/tools/ToolsScreen';

export default function GlobalSearchScreen() {
  const { theme, dict, language } = useAppTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tabMatches = MAIN_TABS.filter((t) => {
      const label = dict.tabs[t.id as keyof typeof dict.tabs];
      return !q || label.toLowerCase().includes(q) || t.id.includes(q);
    }).map((t) => ({
      id: `tab-${t.id}`,
      title: dict.tabs[t.id as keyof typeof dict.tabs],
      category: 'Section',
      route: `/(tabs)/${t.id}`,
    }));

    const toolMatches = TOOLS_CATALOG.filter((tool) => {
      const label = language === 'ar' ? tool.titleAr : tool.titleEn;
      return !q || label.toLowerCase().includes(q) || tool.id.includes(q);
    }).map((tool) => ({
      id: `tool-${tool.id}`,
      title: language === 'ar' ? tool.titleAr : tool.titleEn,
      category: 'Tool',
      route: tool.route ?? '/(tabs)/tools',
    }));

    return [...tabMatches, ...toolMatches];
  }, [query, dict, language]);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={language === 'ar' ? 'ابحث في الأقسام والأدوات...' : 'Search sections, tools, features...'}
        placeholderTextColor={theme.colors.textMuted}
        style={[
          styles.input,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder, color: theme.colors.textPrimary },
        ]}
      />
      {results.map((item) => (
        <TouchableOpacity
          key={item.id}
          onPress={() => router.push(item.route as never)}
          style={[styles.row, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}
        >
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{item.title}</Text>
          <Text style={{ color: theme.accent, fontSize: 12, fontWeight: '600' }}>{item.category}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 10 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  row: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 14, fontWeight: '600' },
});
