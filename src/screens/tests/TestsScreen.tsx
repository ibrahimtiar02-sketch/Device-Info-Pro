import React, { useEffect, useState } from 'react';
import {
  Modal,
  PermissionsAndroid,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { DeviceInfoProNative } from '@modules/device-info';
import { SectionScaffold } from '@/components/SectionScaffold';
import {
  DIAGNOSTIC_TESTS,
  DiagnosticStatus,
  DiagnosticTestDefinition,
} from '@/features/tests/testsCatalog';
import { useAppTheme } from '@/hooks/useAppTheme';
import { TestResultRecord, testRepository } from '@/repositories/testRepository';
import { formatBytes } from '@/utils/formatters';

const COLOR_SEQUENCE = ['#EF4444', '#10B981', '#3B82F6', '#FFFFFF', '#000000'];

export function TestsScreen() {
  const { theme, dict, language } = useAppTheme();
  const [latestResults, setLatestResults] = useState<Record<string, TestResultRecord>>({});
  const [runningId, setRunningId] = useState<string | null>(null);
  const [interactiveTest, setInteractiveTest] = useState<DiagnosticTestDefinition | null>(null);
  const [colorIdx, setColorIdx] = useState(0);
  const [touchedCells, setTouchedCells] = useState<Set<number>>(new Set());
  const [maxPointers, setMaxPointers] = useState(0);

  const loadResults = async () => {
    await testRepository.ensureSeeded();
    const map = await testRepository.getLatestByTest();
    setLatestResults(map);
  };

  useEffect(() => {
    void loadResults();
    return () => {
      DeviceInfoProNative.stopSensorStream();
    };
  }, []);

  const recordOutcome = async (
    testId: string,
    status: DiagnosticStatus,
    durationMs: number,
    summary: string
  ) => {
    await testRepository.saveResult({ testId, status, durationMs, resultSummary: summary });
    await loadResults();
    setRunningId(null);
    setInteractiveTest(null);
  };

  const sampleSensorOnce = (sensorType: number, timeoutMs = 2000): Promise<number[] | null> => {
    return new Promise((resolve) => {
      let resolved = false;
      const sub = DeviceInfoProNative.addListener?.('onSensorReading', (evt) => {
        if (!resolved && evt.sensorType === sensorType) {
          resolved = true;
          sub?.remove();
          DeviceInfoProNative.stopSensorStream();
          resolve(evt.values);
        }
      });
      const started = DeviceInfoProNative.startSensorStream(sensorType);
      if (!started) {
        sub?.remove();
        resolve(null);
        return;
      }
      setTimeout(() => {
        if (!resolved) {
          resolved = true;
          sub?.remove();
          DeviceInfoProNative.stopSensorStream();
          resolve(null);
        }
      }, timeoutMs);
    });
  };

  const handleStartTest = async (test: DiagnosticTestDefinition) => {
    setRunningId(test.id);
    const start = Date.now();

    if (test.requiresPermission) {
      const granted = await PermissionsAndroid.request(
        test.requiresPermission as keyof typeof PermissionsAndroid.PERMISSIONS
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        await recordOutcome(test.id, 'RequiresPermission', Date.now() - start, 'Permission denied by user');
        return;
      }
    }

    switch (test.id) {
      case 'screen_color':
      case 'dead_pixel':
        setColorIdx(0);
        setInteractiveTest(test);
        return;
      case 'touch':
        setTouchedCells(new Set());
        setInteractiveTest(test);
        return;
      case 'multi_touch':
        setMaxPointers(0);
        setInteractiveTest(test);
        return;
      case 'speaker': {
        const res = await DeviceInfoProNative.playSpeakerTestTone();
        if (!res.played) {
          await recordOutcome(test.id, 'Failed', Date.now() - start, res.error ?? 'AudioTrack failed');
        } else {
          setInteractiveTest(test);
        }
        return;
      }
      case 'flashlight': {
        const onRes = await DeviceInfoProNative.setFlashlight(true);
        if (!onRes.supported) {
          await recordOutcome(test.id, 'NotAvailable', Date.now() - start, onRes.error ?? 'No flash');
        } else {
          setTimeout(() => {
            void DeviceInfoProNative.setFlashlight(false);
          }, 700);
          setInteractiveTest(test);
        }
        return;
      }
      case 'vibration': {
        const vib = await DeviceInfoProNative.triggerVibration();
        if (!vib.supported) {
          await recordOutcome(test.id, 'NotAvailable', Date.now() - start, vib.reason ?? 'No vibrator');
        } else {
          setInteractiveTest(test);
        }
        return;
      }
      case 'proximity': {
        const vals = await sampleSensorOnce(8, 2500);
        if (vals === null) {
          await recordOutcome(test.id, 'NotAvailable', Date.now() - start, 'Proximity sensor unavailable');
        } else {
          await recordOutcome(test.id, 'Passed', Date.now() - start, `Reading: ${vals[0]?.toFixed(2)} cm`);
        }
        return;
      }
      case 'accelerometer': {
        const vals = await sampleSensorOnce(1, 2000);
        await recordOutcome(
          test.id,
          vals ? 'Passed' : 'NotAvailable',
          Date.now() - start,
          vals ? `X:${vals[0]?.toFixed(2)} Y:${vals[1]?.toFixed(2)} Z:${vals[2]?.toFixed(2)}` : 'Sensor missing'
        );
        return;
      }
      case 'gyroscope': {
        const vals = await sampleSensorOnce(4, 2000);
        await recordOutcome(
          test.id,
          vals ? 'Passed' : 'NotAvailable',
          Date.now() - start,
          vals ? `X:${vals[0]?.toFixed(3)} Y:${vals[1]?.toFixed(3)} Z:${vals[2]?.toFixed(3)}` : 'Gyroscope not present'
        );
        return;
      }
      case 'compass': {
        const vals = await sampleSensorOnce(2, 2000);
        await recordOutcome(
          test.id,
          vals ? 'Passed' : 'NotAvailable',
          Date.now() - start,
          vals ? `Mag: ${vals.map((v) => v.toFixed(1)).join(', ')} µT` : 'Compass sensor missing'
        );
        return;
      }
      case 'microphone': {
        const mic = await DeviceInfoProNative.sampleMicrophoneLevel();
        if (!mic.permissionGranted) {
          await recordOutcome(test.id, 'RequiresPermission', Date.now() - start, 'Mic permission denied');
        } else if (!mic.supported) {
          await recordOutcome(test.id, 'Failed', Date.now() - start, mic.error ?? 'Mic error');
        } else {
          await recordOutcome(
            test.id,
            'Passed',
            Date.now() - start,
            `Peak: ${mic.peakDbfs?.toFixed(1)} dBFS`
          );
        }
        return;
      }
      case 'camera': {
        const cam = await DeviceInfoProNative.testCameraSession();
        if (!cam.permissionGranted) {
          await recordOutcome(test.id, 'RequiresPermission', Date.now() - start, 'Camera permission denied');
        } else {
          await recordOutcome(
            test.id,
            cam.opened ? 'Passed' : 'Failed',
            Date.now() - start,
            cam.opened ? `Opened & closed Camera ${cam.cameraId}` : `Open failed (${cam.error ?? cam.errorCode})`
          );
        }
        return;
      }
      case 'gps': {
        const loc = await DeviceInfoProNative.getLocationInfo();
        if (!loc.gpsHardwareAvailable) {
          await recordOutcome(test.id, 'NotAvailable', Date.now() - start, 'GPS hardware not present');
        } else if (!loc.locationServicesEnabled) {
          await recordOutcome(test.id, 'Inconclusive', Date.now() - start, 'Location services turned off');
        } else {
          await recordOutcome(
            test.id,
            'Passed',
            Date.now() - start,
            loc.latitude !== null
              ? `Fix: ${loc.latitude.toFixed(4)}, ${loc.longitude?.toFixed(4)}`
              : 'GPS provider ready (no cached fix)'
          );
        }
        return;
      }
      case 'wifi_internet': {
        const t0 = Date.now();
        try {
          const r = await fetch('https://clients3.google.com/generate_204');
          const lat = Date.now() - t0;
          await recordOutcome(test.id, r.ok ? 'Passed' : 'Failed', lat, `HTTP ${r.status} in ${lat} ms`);
        } catch {
          await recordOutcome(test.id, 'Failed', Date.now() - t0, 'No internet reachability');
        }
        return;
      }
      case 'bluetooth': {
        const w = await DeviceInfoProNative.getWirelessInfo();
        if (!w.bluetoothSupported) {
          await recordOutcome(test.id, 'NotAvailable', Date.now() - start, 'Bluetooth not supported');
        } else {
          await recordOutcome(
            test.id,
            w.bluetoothEnabled ? 'Passed' : 'Inconclusive',
            Date.now() - start,
            w.bluetoothEnabled ? 'Bluetooth ON & BLE ' + (w.bleSupported ? 'Ready' : 'N/A') : 'Bluetooth disabled'
          );
        }
        return;
      }
      case 'cpu_performance': {
        const bench = await DeviceInfoProNative.runCpuBenchmark();
        await recordOutcome(
          test.id,
          'Passed',
          bench.durationMs,
          `${bench.primesFound} primes in ${bench.durationMs.toFixed(1)} ms`
        );
        return;
      }
      case 'ram': {
        const ram = await DeviceInfoProNative.getRamInfo();
        await recordOutcome(
          test.id,
          ram.lowMemory ? 'Inconclusive' : 'Passed',
          Date.now() - start,
          `${formatBytes(ram.availableBytes, 1)} available (${ram.usagePercentage.toFixed(1)}% used)`
        );
        return;
      }
      case 'storage_rw': {
        const st = await DeviceInfoProNative.runSafeStorageBenchmark();
        await recordOutcome(
          test.id,
          st.status === 'Available' ? 'Passed' : 'Failed',
          Date.now() - start,
          st.status === 'Available'
            ? `W: ${st.writeSpeedMbPerSec?.toFixed(1)} MB/s | R: ${st.readSpeedMbPerSec?.toFixed(1)} MB/s`
            : st.error ?? 'Failed'
        );
        return;
      }
      case 'hardware_availability': {
        const audit = await DeviceInfoProNative.runHardwareAvailabilityAudit();
        await recordOutcome(
          test.id,
          'Passed',
          Date.now() - start,
          `${audit.supportedCount}/${audit.totalChecked} features supported`
        );
        return;
      }
    }
  };

  const statusColor = (status?: DiagnosticStatus) => {
    switch (status) {
      case 'Passed':
        return theme.colors.success;
      case 'Failed':
        return theme.colors.error;
      case 'RequiresPermission':
      case 'Inconclusive':
        return theme.colors.warning;
      default:
        return theme.colors.textMuted;
    }
  };

  return (
    <SectionScaffold
      title={dict.tabs.tests}
      subtitle="20 Real Hardware & System Diagnostic Tests"
      state="Success"
    >
      {DIAGNOSTIC_TESTS.map((test, index) => {
        const last = latestResults[test.id];
        const isRunning = runningId === test.id;

        return (
          <View
            key={test.id}
            style={[
              styles.card,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder },
            ]}
          >
            <View style={styles.cardHeader}>
              <Text style={[styles.testTitle, { color: theme.colors.textPrimary }]}>
                {`${index + 1}. ${language === 'ar' ? test.nameAr : test.nameEn}`}
              </Text>
              {last && (
                <Text style={{ color: statusColor(last.status), fontWeight: '700', fontSize: 12 }}>
                  {last.status}
                </Text>
              )}
            </View>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>
              {language === 'ar' ? test.descriptionAr : test.descriptionEn}
            </Text>
            {last && (
              <Text style={{ color: theme.accent, fontSize: 12, fontWeight: '600' }}>
                {`${last.resultSummary} (${last.durationMs} ms)`}
              </Text>
            )}
            <TouchableOpacity
              disabled={isRunning}
              onPress={() => void handleStartTest(test)}
              style={[styles.startBtn, { backgroundColor: theme.accent, opacity: isRunning ? 0.6 : 1 }]}
            >
              <Text style={styles.startText}>
                {isRunning ? 'Running...' : last ? 'Retry' : 'Start Test'}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}

      <Modal visible={interactiveTest !== null} animationType="fade">
        {interactiveTest && (
          <View
            style={[
              styles.modalRoot,
              {
                backgroundColor:
                  interactiveTest.id === 'screen_color' || interactiveTest.id === 'dead_pixel'
                    ? COLOR_SEQUENCE[colorIdx]
                    : theme.colors.background,
              },
            ]}
          >
            {(interactiveTest.id === 'screen_color' || interactiveTest.id === 'dead_pixel') && (
              <TouchableOpacity
                style={styles.fullTap}
                onPress={() => setColorIdx((i) => (i + 1) % COLOR_SEQUENCE.length)}
              >
                <View style={styles.overlayPrompt}>
                  <Text style={styles.overlayText}>
                    {`${interactiveTest.nameEn} — Tap to cycle (${colorIdx + 1}/${COLOR_SEQUENCE.length})`}
                  </Text>
                  <View style={styles.confirmRow}>
                    <TouchableOpacity
                      onPress={() => void recordOutcome(interactiveTest.id, 'Passed', 1500, 'Confirmed uniform visually')}
                      style={[styles.confirmBtn, { backgroundColor: theme.colors.success }]}
                    >
                      <Text style={styles.startText}>Pass</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => void recordOutcome(interactiveTest.id, 'Failed', 1500, 'Defect reported')}
                      style={[styles.confirmBtn, { backgroundColor: theme.colors.error }]}
                    >
                      <Text style={styles.startText}>Fail</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            )}

            {interactiveTest.id === 'touch' && (
              <View style={styles.touchPad}>
                <Text style={[styles.padTitle, { color: theme.colors.textPrimary }]}>
                  {`Touch all 12 cells (${touchedCells.size}/12)`}
                </Text>
                <View style={styles.grid}>
                  {Array.from({ length: 12 }).map((_, idx) => {
                    const hit = touchedCells.has(idx);
                    return (
                      <TouchableOpacity
                        key={idx}
                        onPress={() => {
                          const next = new Set(touchedCells);
                          next.add(idx);
                          setTouchedCells(next);
                          if (next.size === 12) {
                            void recordOutcome('touch', 'Passed', 1200, '12/12 grid cells touched');
                          }
                        }}
                        style={[
                          styles.gridCell,
                          {
                            backgroundColor: hit ? theme.colors.success : theme.colors.surface,
                            borderColor: theme.colors.cardBorder,
                          },
                        ]}
                      />
                    );
                  })}
                </View>
                <TouchableOpacity
                  onPress={() => void recordOutcome('touch', 'Skipped', 0, 'Cancelled by user')}
                  style={[styles.confirmBtn, { backgroundColor: theme.colors.error }]}
                >
                  <Text style={styles.startText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            )}

            {interactiveTest.id === 'multi_touch' && (
              <View
                style={styles.touchPad}
                onTouchStart={(e) => setMaxPointers((m) => Math.max(m, e.nativeEvent.touches.length))}
                onTouchMove={(e) => setMaxPointers((m) => Math.max(m, e.nativeEvent.touches.length))}
              >
                <Text style={[styles.padTitle, { color: theme.colors.textPrimary }]}>
                  {`Max Simultaneous Fingers: ${maxPointers}`}
                </Text>
                <View style={styles.confirmRow}>
                  <TouchableOpacity
                    onPress={() =>
                      void recordOutcome(
                        'multi_touch',
                        maxPointers >= 2 ? 'Passed' : 'Inconclusive',
                        1000,
                        `Detected ${maxPointers} simultaneous pointers`
                      )
                    }
                    style={[styles.confirmBtn, { backgroundColor: theme.accent }]}
                  >
                    <Text style={styles.startText}>Finish</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {(interactiveTest.id === 'speaker' ||
              interactiveTest.id === 'flashlight' ||
              interactiveTest.id === 'vibration') && (
              <View style={styles.touchPad}>
                <Text style={[styles.padTitle, { color: theme.colors.textPrimary }]}>
                  {interactiveTest.instructionsEn}
                </Text>
                <View style={styles.confirmRow}>
                  <TouchableOpacity
                    onPress={() =>
                      void recordOutcome(interactiveTest.id, 'Passed', 800, 'Confirmed by user')
                    }
                    style={[styles.confirmBtn, { backgroundColor: theme.colors.success }]}
                  >
                    <Text style={styles.startText}>Yes (Pass)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      void recordOutcome(interactiveTest.id, 'Failed', 800, 'Not perceived by user')
                    }
                    style={[styles.confirmBtn, { backgroundColor: theme.colors.error }]}
                  >
                    <Text style={styles.startText}>No (Fail)</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}
      </Modal>
    </SectionScaffold>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  testTitle: { fontSize: 14, fontWeight: '700', flex: 1 },
  startBtn: { paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  startText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  modalRoot: { flex: 1 },
  fullTap: { flex: 1, justifyContent: 'flex-end', padding: 24 },
  overlayPrompt: { backgroundColor: 'rgba(15,23,42,0.85)', borderRadius: 16, padding: 16, gap: 12 },
  overlayText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  confirmRow: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  confirmBtn: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  touchPad: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 20 },
  padTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: 260, gap: 10, justifyContent: 'center' },
  gridCell: { width: 76, height: 76, borderRadius: 12, borderWidth: 1 },
});
