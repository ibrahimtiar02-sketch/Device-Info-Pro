import React from 'react';
import { Modal, StatusBar, StyleSheet, View } from 'react-native';

interface FullscreenModalProps {
  visible: boolean;
  /** Called on Android back button / back gesture. Must never exit the app. */
  onRequestClose: () => void;
  backgroundColor?: string;
  hideStatusBar?: boolean;
  children: React.ReactNode;
}

/**
 * Edge-to-edge modal used by every full-screen diagnostic.
 * Handling `onRequestClose` is what prevents the Android back gesture
 * (very easy to trigger while touching the screen edges) from closing the app.
 */
export function FullscreenModal({
  visible,
  onRequestClose,
  backgroundColor = '#000000',
  hideStatusBar = true,
  children,
}: FullscreenModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onRequestClose}
    >
      <StatusBar hidden={hideStatusBar} />
      <View style={[styles.root, { backgroundColor }]}>{children}</View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
