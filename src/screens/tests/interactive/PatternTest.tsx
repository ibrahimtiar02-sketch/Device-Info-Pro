import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, RotateCcw, X } from 'lucide-react-native';
import { InteractiveTestProps } from './types';

export interface PatternPage {
  key: string;
  title: string;
  render: () => React.ReactNode;
}

interface PatternTestProps extends InteractiveTestProps {
  pages: PatternPage[];
  passSummary: string;
  failSummary: string;
}

/**
 * Generic full-screen pattern viewer: tap = next pattern, long-press = verdict panel.
 * Used by both the Color/Gradient test and the Dead-Pixel test with different pattern sets.
 */
export function PatternTest({
  pages,
  language,
  passSummary,
  failSummary,
  onComplete,
  onCancel,
}: PatternTestProps) {
  const ar = language === 'ar';
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [verdictOpen, setVerdictOpen] = useState(false);

  const lastIndex = pages.length - 1;
  const page = pages[Math.min(index, lastIndex)];

  const goNext = () => {
    if (index < lastIndex) {
      setIndex(index + 1);
    } else {
      setVerdictOpen(true);
    }
  };

  const restart = () => {
    setIndex(0);
    setVerdictOpen(false);
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={goNext}
        onLongPress={() => setVerdictOpen((v) => !v)}
        delayLongPress={450}
      >
        {page ? page.render() : null}
      </Pressable>

      {!verdictOpen && page && (
        <View pointerEvents="none" style={[styles.chip, { top: insets.top + 10 }]}>
          <Text style={styles.chipText}>
            {`${index + 1}/${pages.length} · ${page.title}`}
          </Text>
          <Text style={styles.chipHint}>
            {ar ? 'اضغط للتالي · ضغطة مطوّلة للنتيجة' : 'Tap for next · Long-press to finish'}
          </Text>
        </View>
      )}

      <TouchableOpacity
        accessibilityLabel={ar ? 'إغلاق' : 'Close'}
        onPress={onCancel}
        style={[styles.closeBtn, { top: insets.top + 10 }]}
      >
        <X size={20} color="#FFFFFF" />
      </TouchableOpacity>

      {verdictOpen && (
        <View style={[styles.panel, { paddingBottom: insets.bottom + 16 }]}>
          <Text style={styles.panelTitle}>
            {ar ? 'هل لاحظت أي عيب في الشاشة؟' : 'Did you notice any defect?'}
          </Text>
          <Text style={styles.panelSub}>
            {ar
              ? 'بكسل ميت، نقطة عالقة، لون غير متجانس أو خطوط.'
              : 'Dead/stuck pixel, uneven color, banding or lines.'}
          </Text>
          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: '#EF4444' }]}
              onPress={() => onComplete({ status: 'Failed', summary: failSummary })}
            >
              <X size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>{ar ? 'نعم، يوجد عيب' : 'Yes, defect'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: '#10B981' }]}
              onPress={() => onComplete({ status: 'Passed', summary: passSummary })}
            >
              <Check size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>{ar ? 'لا، سليمة' : 'No, all good'}</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.restart} onPress={restart}>
            <RotateCcw size={14} color="#CBD5E1" />
            <Text style={styles.restartText}>{ar ? 'إعادة العرض' : 'Replay patterns'}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    position: 'absolute',
    left: 14,
    backgroundColor: 'rgba(15,23,42,0.72)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: '70%',
  },
  chipText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  chipHint: { color: '#CBD5E1', fontSize: 11, marginTop: 2 },
  closeBtn: {
    position: 'absolute',
    right: 14,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15,23,42,0.72)',
  },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15,23,42,0.96)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingHorizontal: 20,
    gap: 10,
  },
  panelTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', textAlign: 'center' },
  panelSub: { color: '#94A3B8', fontSize: 12, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 12, marginTop: 6 },
  btn: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  restart: {
    flexDirection: 'row',
    gap: 6,
    alignSelf: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  restartText: { color: '#CBD5E1', fontSize: 12, fontWeight: '600' },
});
