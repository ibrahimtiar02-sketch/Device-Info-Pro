import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatBytes } from '@/utils/formatters';

export const TOOLS_CATALOG = [
  { id: 'cpu_monitor', titleEn: 'CPU Monitor', titleAr: 'مراقب المعالج', route: '/(tabs)/cpu' },
  { id: 'ram_monitor', titleEn: 'RAM Monitor', titleAr: 'مراقب الذاكرة', route: '/(tabs)/ram' },
  { id: 'battery_monitor', titleEn: 'Battery Monitor', titleAr: 'مراقب البطارية', route: '/(tabs)/battery' },
  { id: 'storage_monitor', titleEn: 'Storage Monitor', titleAr: 'مراقب التخزين', route: '/(tabs)/storage' },
  { id: 'sensor_monitor', titleEn: 'Sensor Monitor', titleAr: 'مراقب المستشعرات', route: '/(tabs)/sensors' },
  { id: 'ip_info', titleEn: 'IP Information', titleAr: 'معلومات IP', route: '/(tabs)/network' },
  { id: 'network_info', titleEn: 'Network Information', titleAr: 'معلومات الشبكة', route: '/(tabs)/network' },
  { id: 'display_info', titleEn: 'Display Information', titleAr: 'معلومات الشاشة', route: '/(tabs)/display' },
  { id: 'apps_info', titleEn: 'Apps Information', titleAr: 'معلومات التطبيقات', route: '/(tabs)/apps' },
  { id: 'connected_devices', titleEn: 'Connected Devices Detector', titleAr: 'كاشف الأجهزة المتصلة', route: '/(tabs)/wireless' },
  { id: 'flashlight', titleEn: 'Flashlight', titleAr: 'الكشاف', route: null },
  { id: 'stopwatch', titleEn: 'Stopwatch', titleAr: 'ساعة الإيقاف', route: null },
  { id: 'unit_converter', titleEn: 'Unit Converter', titleAr: 'محول الوحدات', route: null },
  { id: 'copy_info', titleEn: 'Copy Device Information', titleAr: 'نسخ معلومات الجهاز', route: null },
  { id: 'quick_report', titleEn: 'Quick Report', titleAr: 'تقرير سريع', route: '/(tabs)/reports' },
] as const;

export function ToolsScreen() {
  const { theme, dict, language } = useAppTheme();
  const router = useRouter();

  // Tool 11: Flashlight
  const [torchOn, setTorchOn] = useState(false);
  const [torchMessage, setTorchMessage] = useState<string | null>(null);

  // Tool 12: Stopwatch
  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const swIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Tool 13: Unit Converter (MB -> GB / TB)
  const [mbInput, setMbInput] = useState('1024');

  // Tool 14: Copy status
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  useEffect(() => {
    if (swRunning) {
      const start = Date.now() - swMs;
      swIntervalRef.current = setInterval(() => {
        setSwMs(Date.now() - start);
      }, 50);
    } else if (swIntervalRef.current) {
      clearInterval(swIntervalRef.current);
      swIntervalRef.current = null;
    }
    return () => {
      if (swIntervalRef.current) clearInterval(swIntervalRef.current);
    };
  }, [swRunning]);

  const handleToggleFlashlight = async () => {
    const next = !torchOn;
    const res = await DeviceInfoProNative.setFlashlight(next);
    setTorchOn(res.enabled);
    setTorchMessage(res.error ?? (res.enabled ? 'Torch ON' : 'Torch OFF'));
  };

  const handleCopySection = async (section: 'all' | 'cpu' | 'battery' | 'gpu' | 'network' | 'system') => {
    let text = '';
    if (section === 'all') {
      const d = await DeviceInfoProNative.getDashboardSummary();
      text = `${d.manufacturer} ${d.model} | Android ${d.androidVersion} | CPU: ${d.cpuName} | RAM: ${formatBytes(d.ramTotalBytes)}`;
    } else if (section === 'cpu') {
      const c = await DeviceInfoProNative.getCpuInfo();
      text = `CPU: ${c.processorName} (${c.coreCount} cores, ${c.architecture})`;
    } else if (section === 'battery') {
      const b = await DeviceInfoProNative.getBatteryInfo();
      text = `Battery: ${b.levelPct}% | ${b.status} | ${b.voltageVolts?.toFixed(2) ?? '—'}V | ${b.powerWatts?.toFixed(2) ?? '—'}W`;
    } else if (section === 'gpu') {
      const g = await DeviceInfoProNative.getGpuInfo();
      text = `GPU: ${g.renderer ?? 'N/A'} | Vendor: ${g.vendor ?? 'N/A'} | ${g.openGlEsVersion ?? ''}`;
    } else if (section === 'network') {
      const n = await DeviceInfoProNative.getNetworkInfo();
      text = `Network: ${n.connectionType} | Local IP: ${n.localIp ?? 'N/A'}`;
    } else {
      const s = await DeviceInfoProNative.getSystemInfo();
      text = `Android ${s.androidVersion} (API ${s.apiLevel}) | Patch: ${s.securityPatch ?? 'N/A'}`;
    }
    await Clipboard.setStringAsync(text);
    setCopyStatus(`Copied ${section.toUpperCase()} info`);
    setTimeout(() => setCopyStatus(null), 2000);
  };

  const mbVal = Number.parseFloat(mbInput) || 0;

  return (
    <SectionScaffold title={dict.tabs.tools} subtitle="15 Practical Hardware & System Tools" state="Success">
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.cardTitle, { color: theme.accent }]}>
          {language === 'ar' ? 'الكشاف (Flashlight)' : 'Flashlight'}
        </Text>
        <TouchableOpacity
          onPress={() => void handleToggleFlashlight()}
          style={[styles.btn, { backgroundColor: torchOn ? theme.colors.warning : theme.accent }]}
        >
          <Text style={styles.btnText}>{torchOn ? 'Turn OFF' : 'Turn ON'}</Text>
        </TouchableOpacity>
        {torchMessage && <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>{torchMessage}</Text>}
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.cardTitle, { color: theme.accent }]}>
          {language === 'ar' ? 'ساعة الإيقاف (Stopwatch)' : 'Stopwatch'}
        </Text>
        <Text style={[styles.swDisplay, { color: theme.colors.textPrimary }]}>
          {(swMs / 1000).toFixed(2)} s
        </Text>
        <View style={styles.row}>
          <TouchableOpacity
            onPress={() => setSwRunning((r) => !r)}
            style={[styles.btn, { flex: 1, backgroundColor: theme.accent }]}
          >
            <Text style={styles.btnText}>{swRunning ? 'Pause' : 'Start'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setSwRunning(false);
              setSwMs(0);
            }}
            style={[styles.btn, { flex: 1, backgroundColor: theme.colors.surfaceElevated, borderWidth: 1, borderColor: theme.colors.cardBorder }]}
          >
            <Text style={[styles.btnText, { color: theme.colors.textPrimary }]}>Reset</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.cardTitle, { color: theme.accent }]}>
          {language === 'ar' ? 'محول الوحدات (MB → GB / TB)' : 'Unit Converter (MB → GB / TB)'}
        </Text>
        <TextInput
          keyboardType="numeric"
          value={mbInput}
          onChangeText={setMbInput}
          style={[styles.input, { color: theme.colors.textPrimary, borderColor: theme.colors.cardBorder }]}
        />
        <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>
          {`${mbVal} MB = ${(mbVal / 1024).toFixed(4)} GB = ${(mbVal / (1024 * 1024)).toFixed(6)} TB`}
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.cardTitle, { color: theme.accent }]}>
          {language === 'ar' ? 'حافظة معلومات الجهاز' : 'Device Information Clipboard'}
        </Text>
        <View style={styles.chipWrap}>
          {(['all', 'cpu', 'battery', 'gpu', 'network', 'system'] as const).map((sec) => (
            <TouchableOpacity
              key={sec}
              onPress={() => void handleCopySection(sec)}
              style={[styles.chip, { borderColor: theme.colors.cardBorder, backgroundColor: theme.colors.surfaceElevated }]}
            >
              <Text style={{ color: theme.colors.textPrimary, fontSize: 12, fontWeight: '600' }}>
                {`Copy ${sec.toUpperCase()}`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {copyStatus && <Text style={{ color: theme.colors.success, fontSize: 12 }}>{copyStatus}</Text>}
      </View>

      <InfoCard
        title={language === 'ar' ? 'أدوات المراقبة والفحص السريع' : 'Quick Monitors & Utilities'}
        rows={TOOLS_CATALOG.filter((t) => t.route !== null).map((t) => ({
          label: language === 'ar' ? t.titleAr : t.titleEn,
          value: 'Open →',
          accent: true,
        }))}
      />

      <TouchableOpacity
        onPress={() => router.push('/monitoring' as never)}
        style={[styles.btn, { backgroundColor: theme.accent }]}
      >
        <Text style={styles.btnText}>
          {language === 'ar' ? 'فتح مركز المراقبة الحية الموحد' : 'Open Live Monitoring Center'}
        </Text>
      </TouchableOpacity>
    </SectionScaffold>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  btn: { paddingVertical: 11, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  row: { flexDirection: 'row', gap: 10 },
  swDisplay: { fontSize: 28, fontWeight: '800', textAlign: 'center' },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7 },
});
