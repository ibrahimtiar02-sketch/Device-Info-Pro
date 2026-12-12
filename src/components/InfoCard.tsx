import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface InfoRowItem {
  label: string;
  value: string | number | null | undefined;
  accent?: boolean;
}

interface InfoCardProps {
  title: string;
  rows: InfoRowItem[];
  footerNote?: string;
}

export function InfoCard({ title, rows, footerNote }: InfoCardProps) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.cardBorder,
        },
      ]}
    >
      <Text style={[styles.title, { color: theme.accent }]}>{title}</Text>
      <View style={styles.rows}>
        {rows.map((row, idx) => (
          <View
            key={`${row.label}-${idx}`}
            style={[
              styles.row,
              idx < rows.length - 1 && {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: theme.colors.cardBorder,
              },
            ]}
          >
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
              {row.label}
            </Text>
            <Text
              selectable
              style={[
                styles.value,
                { color: row.accent ? theme.accent : theme.colors.textPrimary },
              ]}
            >
              {row.value !== null && row.value !== undefined && row.value !== ''
                ? String(row.value)
                : '—'}
            </Text>
          </View>
        ))}
      </View>
      {footerNote ? (
        <Text style={[styles.footer, { color: theme.colors.textMuted }]}>{footerNote}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  rows: {
    gap: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  label: {
    fontSize: 13,
    flex: 1,
  },
  value: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1.3,
    textAlign: 'right',
  },
  footer: {
    fontSize: 11,
    marginTop: 4,
  },
});
