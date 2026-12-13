import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Check, RotateCcw, X } from 'lucide-react-native';

interface ConfirmDialogProps {
  visible: boolean;
  language: 'ar' | 'en';
  title: string;
  message: string;
  onPass: () => void;
  onFail: () => void;
  onReplay?: () => void;
  onCancel: () => void;
}

/** Centered confirmation card for perception tests (speaker, flashlight, vibration). */
export function ConfirmDialog({
  visible,
  language,
  title,
  message,
  onPass,
  onFail,
  onReplay,
  onCancel,
}: ConfirmDialogProps) {
  const ar = language === 'ar';
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          {onReplay && (
            <TouchableOpacity style={styles.replay} onPress={onReplay}>
              <RotateCcw size={16} color="#38BDF8" />
              <Text style={styles.replayText}>{ar ? 'إعادة التشغيل' : 'Replay'}</Text>
            </TouchableOpacity>
          )}

          <View style={styles.row}>
            <TouchableOpacity style={[styles.btn, { backgroundColor: '#EF4444' }]} onPress={onFail}>
              <X size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>{ar ? 'لا' : 'No'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, { backgroundColor: '#10B981' }]} onPress={onPass}>
              <Check size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>{ar ? 'نعم' : 'Yes'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={onCancel} style={styles.cancel}>
            <Text style={styles.cancelText}>{ar ? 'إلغاء' : 'Cancel'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2,6,23,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#0F172A',
    borderRadius: 24,
    padding: 22,
    gap: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  title: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  message: { color: '#CBD5E1', fontSize: 14, textAlign: 'center', lineHeight: 21 },
  replay: {
    flexDirection: 'row',
    gap: 6,
    alignSelf: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#0C4A6E',
  },
  replayText: { color: '#38BDF8', fontWeight: '700', fontSize: 13 },
  row: { flexDirection: 'row', gap: 12, marginTop: 4 },
  btn: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  cancel: { alignSelf: 'center', paddingVertical: 6 },
  cancelText: { color: '#64748B', fontSize: 12, fontWeight: '600' },
});
