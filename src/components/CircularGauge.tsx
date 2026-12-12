import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useAppTheme } from '@/hooks/useAppTheme';

interface CircularGaugeProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label: string;
  sublabel?: string;
  color?: string;
}

export function CircularGauge({
  percentage,
  size = 96,
  strokeWidth = 9,
  label,
  sublabel,
  color,
}: CircularGaugeProps) {
  const { theme } = useAppTheme();
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;
  const activeColor = color ?? theme.accent;

  return (
    <View style={styles.container}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={theme.colors.cardBorder}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={activeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
            fill="none"
          />
        </Svg>
        <View style={styles.centerOverlay}>
          <Text style={[styles.pctText, { color: theme.colors.textPrimary }]}>
            {`${Math.round(clamped)}%`}
          </Text>
        </View>
      </View>
      <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{label}</Text>
      {sublabel ? (
        <Text style={[styles.sublabel, { color: theme.colors.textSecondary }]}>{sublabel}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 4 },
  centerOverlay: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  pctText: { fontSize: 16, fontWeight: '800' },
  label: { fontSize: 12, fontWeight: '700' },
  sublabel: { fontSize: 11 },
});
