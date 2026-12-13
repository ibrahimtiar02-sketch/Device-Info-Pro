import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppLanguage } from '@/types/common';
import { PatternPage } from './PatternTest';

const fill = StyleSheet.absoluteFillObject;

// ---------- Dead / stuck pixel test: pure solid fields ----------
const SOLID_FIELDS: { key: string; en: string; ar: string; color: string }[] = [
  { key: 'black', en: 'Black', ar: 'أسود', color: '#000000' },
  { key: 'white', en: 'White', ar: 'أبيض', color: '#FFFFFF' },
  { key: 'red', en: 'Red', ar: 'أحمر', color: '#FF0000' },
  { key: 'green', en: 'Green', ar: 'أخضر', color: '#00FF00' },
  { key: 'blue', en: 'Blue', ar: 'أزرق', color: '#0000FF' },
  { key: 'cyan', en: 'Cyan', ar: 'سماوي', color: '#00FFFF' },
  { key: 'magenta', en: 'Magenta', ar: 'أرجواني', color: '#FF00FF' },
  { key: 'yellow', en: 'Yellow', ar: 'أصفر', color: '#FFFF00' },
  { key: 'gray', en: 'Gray 50%', ar: 'رمادي 50%', color: '#808080' },
];

export function buildDeadPixelPages(language: AppLanguage): PatternPage[] {
  return SOLID_FIELDS.map((f) => ({
    key: f.key,
    title: language === 'ar' ? f.ar : f.en,
    render: () => <View style={[fill, { backgroundColor: f.color }]} />,
  }));
}

// ---------- Display color test: bars, gradients, steps, checkerboard ----------
const BAR_COLORS = ['#FFFFFF', '#FFFF00', '#00FFFF', '#00FF00', '#FF00FF', '#FF0000', '#0000FF', '#000000'];

const GRADIENT_STEPS = 64;
const GRADIENT_ROWS: { key: string; make: (v: number) => string }[] = [
  { key: 'gray', make: (v) => `rgb(${v},${v},${v})` },
  { key: 'red', make: (v) => `rgb(${v},0,0)` },
  { key: 'green', make: (v) => `rgb(0,${v},0)` },
  { key: 'blue', make: (v) => `rgb(0,0,${v})` },
];
const GRADIENT_VALUES = Array.from({ length: GRADIENT_STEPS }, (_, i) =>
  Math.round((i / (GRADIENT_STEPS - 1)) * 255)
);

const GRAY_STEPS = Array.from({ length: 16 }, (_, i) => ({
  pct: Math.round((i / 15) * 100),
  value: Math.round((i / 15) * 255),
}));

function ColorBars() {
  return (
    <View style={[fill, styles.rowFlex]}>
      {BAR_COLORS.map((c) => (
        <View key={c} style={{ flex: 1, backgroundColor: c }} />
      ))}
    </View>
  );
}

function Gradients() {
  return (
    <View style={fill}>
      {GRADIENT_ROWS.map((row) => (
        <View key={row.key} style={styles.gradientRow}>
          {GRADIENT_VALUES.map((v) => (
            <View key={v} style={{ flex: 1, backgroundColor: row.make(v) }} />
          ))}
        </View>
      ))}
    </View>
  );
}

function GrayscaleSteps() {
  return (
    <View style={fill}>
      {GRAY_STEPS.map((s) => (
        <View
          key={s.pct}
          style={[styles.stepBlock, { backgroundColor: `rgb(${s.value},${s.value},${s.value})` }]}
        >
          <Text style={{ color: s.value > 127 ? '#000000' : '#FFFFFF', fontSize: 11, fontWeight: '700' }}>
            {`${s.pct}%`}
          </Text>
        </View>
      ))}
    </View>
  );
}

const CHECK_COLS = 8;
const CHECK_ROWS = 16;
function Checkerboard() {
  return (
    <View style={fill}>
      {Array.from({ length: CHECK_ROWS }, (_, r) => (
        <View key={r} style={styles.rowFlex}>
          {Array.from({ length: CHECK_COLS }, (_, c) => (
            <View
              key={c}
              style={{ flex: 1, backgroundColor: (r + c) % 2 === 0 ? '#FFFFFF' : '#000000' }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

export function buildColorTestPages(language: AppLanguage): PatternPage[] {
  const ar = language === 'ar';
  return [
    { key: 'bars', title: ar ? 'أشرطة الألوان' : 'Color bars', render: () => <ColorBars /> },
    {
      key: 'gradients',
      title: ar ? 'تدرجات الألوان (فحص التقطّع)' : 'Gradients (banding check)',
      render: () => <Gradients />,
    },
    {
      key: 'steps',
      title: ar ? 'تدرج الرمادي' : 'Grayscale steps',
      render: () => <GrayscaleSteps />,
    },
    {
      key: 'checker',
      title: ar ? 'لوح الشطرنج (التباين والظلال)' : 'Checkerboard (contrast / ghosting)',
      render: () => <Checkerboard />,
    },
  ];
}

const styles = StyleSheet.create({
  rowFlex: { flex: 1, flexDirection: 'row' },
  gradientRow: { flex: 1, flexDirection: 'row' },
  stepBlock: { flex: 1, justifyContent: 'center', alignItems: 'flex-end', paddingRight: 12 },
});
