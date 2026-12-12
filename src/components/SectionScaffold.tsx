import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AlertTriangle, Lock, RefreshCw, ShieldAlert } from 'lucide-react-native';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenLoadState } from '@/types/common';

interface SectionScaffoldProps {
  title: string;
  subtitle?: string;
  state: ScreenLoadState;
  errorMessage?: string;
  onRetry?: () => void;
  onRequestPermission?: () => void;
  children?: React.ReactNode;
}

export function SectionScaffold({
  title,
  subtitle,
  state,
  errorMessage,
  onRetry,
  onRequestPermission,
  children,
}: SectionScaffoldProps) {
  const { theme, dict } = useAppTheme();

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {state === 'Loading' && (
        <View style={[styles.stateCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
          <ActivityIndicator size="large" color={theme.accent} />
          <Text style={[styles.stateText, { color: theme.colors.textSecondary }]}>
            {dict.states.loading}
          </Text>
        </View>
      )}

      {state === 'Empty' && (
        <View style={[styles.stateCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
          <Text style={[styles.stateText, { color: theme.colors.textSecondary }]}>
            {dict.states.empty}
          </Text>
        </View>
      )}

      {state === 'Error' && (
        <View style={[styles.stateCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.error }]}>
          <AlertTriangle size={28} color={theme.colors.error} />
          <Text style={[styles.stateText, { color: theme.colors.textPrimary }]}>
            {errorMessage || dict.states.error}
          </Text>
          {onRetry && (
            <TouchableOpacity
              onPress={onRetry}
              style={[styles.actionBtn, { backgroundColor: theme.accent }]}
            >
              <RefreshCw size={16} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>{dict.states.retry}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {state === 'PermissionRequired' && (
        <View style={[styles.stateCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.warning }]}>
          <Lock size={28} color={theme.colors.warning} />
          <Text style={[styles.stateText, { color: theme.colors.textPrimary }]}>
            {dict.states.permissionRequired}
          </Text>
          {onRequestPermission && (
            <TouchableOpacity
              onPress={onRequestPermission}
              style={[styles.actionBtn, { backgroundColor: theme.accent }]}
            >
              <Text style={styles.actionBtnText}>{dict.states.grantPermission}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {state === 'NotSupported' && (
        <View style={[styles.stateCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
          <ShieldAlert size={28} color={theme.colors.textMuted} />
          <Text style={[styles.stateText, { color: theme.colors.textSecondary }]}>
            {dict.states.notSupported}
          </Text>
        </View>
      )}

      {state === 'Success' && children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  header: { gap: 4 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 13 },
  stateCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  stateText: { fontSize: 14, textAlign: 'center' },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  actionBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
});
