import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Star, Trash2 } from 'lucide-react-native';
import { useAppTheme } from '@/hooks/useAppTheme';
import { MAIN_TABS } from '@/navigation/tabsConfig';
import { FavoriteRecord, favoritesRepository } from '@/repositories/favoritesRepository';
import { TabId } from '@/types/common';

export default function FavoritesScreen() {
  const { theme, dict } = useAppTheme();
  const router = useRouter();
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);

  const loadFavorites = async () => {
    const list = await favoritesRepository.list();
    setFavorites(list);
  };

  useEffect(() => {
    void loadFavorites();
  }, []);

  const toggleFavorite = async (tabId: TabId) => {
    const exists = favorites.some((f) => f.tabId === tabId);
    if (exists) {
      await favoritesRepository.remove(tabId);
    } else {
      await favoritesRepository.add(tabId);
    }
    await loadFavorites();
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.heading, { color: theme.accent }]}>{dict.menu.favorites}</Text>
      {favorites.map((fav) => (
        <View
          key={fav.tabId}
          style={[styles.row, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}
        >
          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={() => router.push(`/(tabs)/${fav.tabId}` as never)}
          >
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
              {dict.tabs[fav.tabId as keyof typeof dict.tabs]}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => void toggleFavorite(fav.tabId)}>
            <Trash2 size={18} color={theme.colors.error} />
          </TouchableOpacity>
        </View>
      ))}

      <Text style={[styles.heading, { color: theme.colors.textSecondary, marginTop: 12 }]}>
        Add / Remove Sections
      </Text>
      {MAIN_TABS.map((t) => {
        const isFav = favorites.some((f) => f.tabId === t.id);
        return (
          <TouchableOpacity
            key={t.id}
            onPress={() => void toggleFavorite(t.id)}
            style={[styles.row, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}
          >
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
              {dict.tabs[t.id as keyof typeof dict.tabs]}
            </Text>
            <Star size={18} color={isFav ? theme.accent : theme.colors.textMuted} fill={isFav ? theme.accent : 'none'} />
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 10 },
  heading: { fontSize: 15, fontWeight: '700' },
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
