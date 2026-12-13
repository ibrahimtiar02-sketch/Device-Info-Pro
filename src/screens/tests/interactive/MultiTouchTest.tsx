import React, { useRef, useState } from 'react';
import {
  GestureResponderEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, X } from 'lucide-react-native';
import { InteractiveTestProps } from './types';

const POINTER_COLORS = [
  '#EF4444',
  '#F59E0B',
  '#10B981',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F97316',
  '#84CC16',
  '#06B6D4',
];
const MAX_SLOTS = 10;
const RADIUS = 38;

interface Pointer {
  id: number;
  x: number;
  y: number;
}

/**
 * Real multi-touch test: every active finger is drawn as a numbered circle that follows it,
 * and the maximum number of simultaneous touch points is recorded.
 */
export function MultiTouchTest({ language, onComplete, onCancel }: InteractiveTestProps) {
  const ar = language === 'ar';
  const insets = useSafeAreaInsets();
  const [pointers, setPointers] = useState<Pointer[]>([]);
  const [maxCount, setMaxCount] = useState(0);
  const maxRef = useRef(0);

  const update = (e: GestureResponderEvent) => {
    const list: Pointer[] = e.nativeEvent.touches.map((t) => ({
      id: Number(t.identifier),
      x: t.locationX,
      y: t.locationY,
    }));
    setPointers(list);
    if (list.length > maxRef.current) {
      maxRef.current = list.length;
      setMaxCount(list.length);
    }
  };

  const finish = () => {
    const n = maxRef.current;
    if (n >= 2) {
      onComplete({
        status: 'Passed',
        summary: ar
          ? `الشاشة تدعم ${n} نقاط لمس متزامنة`
          : `Screen supports ${n} simultaneous touch points`,
      });
    } else {
      onComplete({
        status: 'Inconclusive',
        summary:
          n === 1
            ? ar
              ? 'رُصدت نقطة لمس واحدة فقط'
              : 'Only 1 touch point detected'
            : ar
              ? 'لم تُرصد أي لمسة'
              : 'No touch detected',
      });
    }
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={onCancel} style={styles.iconBtn} accessibilityLabel="Close">
            <X size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.title}>{ar ? 'اللمس المتعدد' : 'Multi-Touch'}</Text>
            <Text style={styles.sub}>
              {ar
                ? 'ضع أكبر عدد ممكن من الأصابع على الشاشة'
                : 'Place as many fingers as you can on the screen'}
            </Text>
          </View>
          <TouchableOpacity onPress={finish} style={[styles.iconBtn, styles.doneBtn]}>
            <Check size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{pointers.length}</Text>
            <Text style={styles.statLabel}>{ar ? 'نشطة الآن' : 'Active'}</Text>
          </View>
          <View style={styles.dots}>
            {Array.from({ length: MAX_SLOTS }, (_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i < maxCount && { backgroundColor: POINTER_COLORS[i % POINTER_COLORS.length] },
                ]}
              />
            ))}
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{maxCount}</Text>
            <Text style={styles.statLabel}>{ar ? 'الأقصى' : 'Max'}</Text>
          </View>
        </View>
      </View>

      <View style={styles.pad}>
        {pointers.length === 0 && (
          <View pointerEvents="none" style={styles.hintWrap}>
            <Text style={styles.hint}>
              {ar ? 'المس الشاشة بإصبعين أو أكثر' : 'Touch the screen with 2+ fingers'}
            </Text>
          </View>
        )}
        {pointers.map((p) => (
          <View
            key={p.id}
            pointerEvents="none"
            style={[
              styles.circle,
              {
                left: p.x - RADIUS,
                top: p.y - RADIUS,
                backgroundColor: `${POINTER_COLORS[p.id % POINTER_COLORS.length]}CC`,
                borderColor: POINTER_COLORS[p.id % POINTER_COLORS.length],
              },
            ]}
          >
            <Text style={styles.circleText}>{p.id + 1}</Text>
          </View>
        ))}
        {/* Transparent responder layer: all fingers are reported through nativeEvent.touches. */}
        <View
          style={StyleSheet.absoluteFill}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={update}
          onResponderStart={update}
          onResponderMove={update}
          onResponderEnd={update}
          onResponderRelease={update}
          onResponderTerminate={update}
          onTouchStart={update}
          onTouchMove={update}
          onTouchEnd={update}
          onTouchCancel={update}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B1220' },
  header: { backgroundColor: '#0F172A', paddingHorizontal: 14, paddingBottom: 12, gap: 10 },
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
  doneBtn: { backgroundColor: '#059669' },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stat: { alignItems: 'center', minWidth: 52 },
  statValue: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  statLabel: { color: '#94A3B8', fontSize: 10, fontWeight: '600' },
  dots: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 5 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#1E293B' },
  pad: { flex: 1, backgroundColor: '#0B1220' },
  hintWrap: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  hint: { color: '#475569', fontSize: 16, fontWeight: '700' },
  circle: {
    position: 'absolute',
    width: RADIUS * 2,
    height: RADIUS * 2,
    borderRadius: RADIUS,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleText: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
});
