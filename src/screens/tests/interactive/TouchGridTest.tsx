import React, { useRef, useState } from 'react';
import {
  GestureResponderEvent,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlertTriangle, X } from 'lucide-react-native';
import { InteractiveTestProps } from './types';

const COLS = 6;
const ACCENT = '#10B981';

/**
 * Full-screen coverage test. The whole body is a grid; every cell touched (tap OR drag,
 * with any number of fingers) is marked. Rows are derived from the screen aspect ratio so cells stay square.
 */
export function TouchGridTest({ language, onComplete, onCancel }: InteractiveTestProps) {
  const ar = language === 'ar';
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [touched, setTouched] = useState<Set<number>>(() => new Set());
  const touchedRef = useRef<Set<number>>(new Set());
  const doneRef = useRef(false);

  const cellW = size.w > 0 ? size.w / COLS : 0;
  const rows = cellW > 0 ? Math.max(4, Math.round(size.h / cellW)) : 0;
  const cellH = rows > 0 ? size.h / rows : 0;
  const total = COLS * rows;

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ w: width, h: height });
  };

  const handleTouches = (e: GestureResponderEvent) => {
    if (doneRef.current || cellW <= 0 || cellH <= 0 || total === 0) return;
    let changed = false;
    for (const t of e.nativeEvent.touches) {
      const col = Math.floor(t.locationX / cellW);
      const row = Math.floor(t.locationY / cellH);
      if (col < 0 || col >= COLS || row < 0 || row >= rows) continue;
      const id = row * COLS + col;
      if (!touchedRef.current.has(id)) {
        touchedRef.current.add(id);
        changed = true;
      }
    }
    if (!changed) return;
    setTouched(new Set(touchedRef.current));
    if (touchedRef.current.size >= total) {
      doneRef.current = true;
      onComplete({
        status: 'Passed',
        summary: ar
          ? `تمت تغطية ${total}/${total} خلية (100%)`
          : `Full coverage: ${total}/${total} cells (100%)`,
      });
    }
  };

  const reportDeadZone = () => {
    doneRef.current = true;
    const pct = total > 0 ? Math.round((touchedRef.current.size / total) * 100) : 0;
    onComplete({
      status: 'Failed',
      summary: ar
        ? `منطقة لا تستجيب للمس — التغطية ${pct}% (${touchedRef.current.size}/${total})`
        : `Unresponsive zone reported — coverage ${pct}% (${touchedRef.current.size}/${total})`,
    });
  };

  const pct = total > 0 ? Math.round((touched.size / total) * 100) : 0;

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={onCancel} style={styles.iconBtn} accessibilityLabel="Close">
            <X size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.title}>{ar ? 'اختبار اللمس' : 'Touch Test'}</Text>
            <Text style={styles.sub}>
              {ar
                ? 'اسحب إصبعك على كل الشاشة حتى تمتلئ الخلايا'
                : 'Swipe over the whole screen until every cell is filled'}
            </Text>
          </View>
          <TouchableOpacity onPress={reportDeadZone} style={[styles.iconBtn, styles.warnBtn]}>
            <AlertTriangle size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${pct}%` }]} />
        </View>
        <Text style={styles.pct}>{`${pct}% · ${touched.size}/${total}`}</Text>
      </View>

      <View style={styles.body} onLayout={onLayout}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {Array.from({ length: rows }, (_, r) => (
            <View key={r} style={styles.gridRow}>
              {Array.from({ length: COLS }, (_, c) => {
                const hit = touched.has(r * COLS + c);
                return (
                  <View
                    key={c}
                    style={[styles.cell, hit && { backgroundColor: ACCENT, borderColor: ACCENT }]}
                  />
                );
              })}
            </View>
          ))}
        </View>
        {/* Transparent responder layer: the only touch target, so locationX/Y are grid-relative. */}
        <View
          style={StyleSheet.absoluteFill}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={handleTouches}
          onResponderStart={handleTouches}
          onResponderMove={handleTouches}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B1220' },
  header: { backgroundColor: '#0F172A', paddingHorizontal: 14, paddingBottom: 10, gap: 6 },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerCenter: { flex: 1 },
  title: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  sub: { color: '#94A3B8', fontSize: 11, marginTop: 1 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
  },
  warnBtn: { backgroundColor: '#B45309' },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: '#1E293B', overflow: 'hidden' },
  progressFill: { height: 6, backgroundColor: ACCENT },
  pct: { color: '#CBD5E1', fontSize: 11, fontWeight: '700', textAlign: 'center' },
  body: { flex: 1 },
  gridRow: { flex: 1, flexDirection: 'row' },
  cell: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: '#334155',
    backgroundColor: '#111A2E',
  },
});
