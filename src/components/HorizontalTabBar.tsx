import React, { useRef } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Icons from 'lucide-react-native';
import { useAppTheme } from '@/hooks/useAppTheme';
import { MAIN_TABS } from '@/navigation/tabsConfig';
import { TabId } from '@/types/common';

interface HorizontalTabBarProps {
  activeTab: TabId;
}

function getNestedTitle(dict: Record<string, unknown>, keyPath: string): string {
  const parts = keyPath.split('.');
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return keyPath;
    }
  }
  return typeof current === 'string' ? current : keyPath;
}

export function HorizontalTabBar({ activeTab }: HorizontalTabBarProps) {
  const { theme, dict } = useAppTheme();
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.cardBorder,
        },
      ]}
    >
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {MAIN_TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          const IconComponent =
            (Icons as unknown as Record<string, React.ComponentType<{ size?: number; color?: string }>>)[
              tab.icon
            ] ?? Icons.Circle;
          const title = getNestedTitle(dict as unknown as Record<string, unknown>, tab.titleKey);

          return (
            <TouchableOpacity
              key={tab.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              onPress={() => router.push(`/(tabs)/${tab.id}` as never)}
              style={[
                styles.tabItem,
                {
                  backgroundColor: isActive ? theme.colors.accentSoft : 'transparent',
                  borderColor: isActive ? theme.accent : 'transparent',
                },
              ]}
            >
              <IconComponent
                size={16}
                color={isActive ? theme.accent : theme.colors.textSecondary}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.tabText,
                  {
                    color: isActive ? theme.accent : theme.colors.textSecondary,
                    fontWeight: isActive ? '700' : '500',
                  },
                ]}
              >
                {title}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 12,
    gap: 8,
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  tabText: {
    fontSize: 13,
  },
});
