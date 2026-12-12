import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { useAppTheme } from '@/hooks/useAppTheme';

interface MiniSparklineChartProps {
  title: string;
  values: number[];
  unit?: string;
  height?: number;
}

export function MiniSparklineChart({
  title,
  values,
  unit = '',
  height = 80,
}: MiniSparklineChartProps) {
  const { theme } = useAppTheme();
  const width = 300;

  if (values.length < 2) {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder },
        ]}
      >
        <Text style={[styles.title, { color: theme.accent }]}>{title}</Text>
        <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>—</Text>
      </View>
    );
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = values
    .map((val, idx) => {
      const x = (idx / (values.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 12) - 6;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const latest = values[values.length - 1];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.accent }]}>{title}</Text>
        <Text style={[styles.latest, { color: theme.colors.textPrimary }]}>
          {`${latest?.toFixed(1)}${unit}`}
        </Text>
      </View>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Polyline
          fill="none"
          stroke={theme.accent}
          strokeWidth="2.5"
          points={points}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 14, fontWeight: '700' },
  latest: { fontSize: 14, fontWeight: '800' },
});
