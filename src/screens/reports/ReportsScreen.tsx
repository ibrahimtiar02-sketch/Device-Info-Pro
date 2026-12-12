import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import { Copy, FileText, Share2, Trash2 } from 'lucide-react-native';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';
import { chargingRepository, ChargingSessionRecord } from '@/repositories/chargingRepository';
import { ReportRecord, reportsRepository } from '@/repositories/reportsRepository';
import {
  compareSnapshots,
  DeviceSnapshotRecord,
  SnapshotDiffItem,
  snapshotsRepository,
} from '@/repositories/snapshotsRepository';
import { TestResultRecord, testRepository } from '@/repositories/testRepository';
import { buildDeviceReportPayload, exportReportFile } from '@/services/reportGenerator';

type ReportFilter = 'all' | 'pdf' | 'txt';

export function ReportsScreen() {
  const { theme, dict, language } = useAppTheme();
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [tests, setTests] = useState<TestResultRecord[]>([]);
  const [sessions, setSessions] = useState<ChargingSessionRecord[]>([]);
  const [snapshots, setSnapshots] = useState<DeviceSnapshotRecord[]>([]);
  const [diffs, setDiffs] = useState<SnapshotDiffItem[] | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ReportFilter>('all');
  const [busy, setBusy] = useState(false);

  const loadAll = async () => {
    const [r, t, c, s] = await Promise.all([
      reportsRepository.list(),
      testRepository.listHistory(15),
      chargingRepository.listRecentSessions(10),
      snapshotsRepository.listSnapshots(10),
    ]);
    setReports(r);
    setTests(t);
    setSessions(c);
    setSnapshots(s);
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (filter !== 'all' && r.format !== filter) return false;
      if (q && !r.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [reports, search, filter]);

  const handleGenerate = async (type: 'full' | 'quick', format: 'pdf' | 'txt') => {
    setBusy(true);
    try {
      const payload = await buildDeviceReportPayload(type);
      const uri = await exportReportFile(payload, format);
      await reportsRepository.save({
        title: payload.title,
        reportType: type,
        format,
        fileUri: uri,
        contentPreview: payload.plainText.slice(0, 240),
      });
      await loadAll();
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCopyQuick = async () => {
    const payload = await buildDeviceReportPayload('quick');
    await Clipboard.setStringAsync(payload.plainText);
  };

  const handleSaveSnapshot = async () => {
    const summary = await DeviceInfoProNative.getDashboardSummary();
    await snapshotsRepository.saveSnapshot(
      `Snapshot ${new Date().toLocaleTimeString()}`,
      summary
    );
    await loadAll();
  };

  const handleCompareSnapshot = async (snap: DeviceSnapshotRecord) => {
    const current = await DeviceInfoProNative.getDashboardSummary();
    setDiffs(compareSnapshots(snap.payload, current));
  };

  const handleDeleteReport = (report: ReportRecord) => {
    Alert.alert(
      language === 'ar' ? 'تأكيد الحذف' : 'Confirm Delete',
      report.title,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void reportsRepository.remove(report.id).then(loadAll);
          },
        },
      ]
    );
  };

  return (
    <SectionScaffold title={dict.tabs.reports} subtitle="PDF & TXT Reports, History & Snapshots" state="Success">
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.cardTitle, { color: theme.accent }]}>
          {language === 'ar' ? 'إنشاء وتصدير تقرير' : 'Generate & Export Report'}
        </Text>
        <View style={styles.btnGrid}>
          <TouchableOpacity
            disabled={busy}
            onPress={() => void handleGenerate('full', 'pdf')}
            style={[styles.btn, { backgroundColor: theme.accent }]}
          >
            <FileText size={15} color="#FFFFFF" />
            <Text style={styles.btnText}>Full PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity
            disabled={busy}
            onPress={() => void handleGenerate('full', 'txt')}
            style={[styles.btn, { backgroundColor: theme.colors.info }]}
          >
            <FileText size={15} color="#FFFFFF" />
            <Text style={styles.btnText}>Full TXT</Text>
          </TouchableOpacity>
          <TouchableOpacity
            disabled={busy}
            onPress={() => void handleGenerate('quick', 'pdf')}
            style={[styles.btn, { backgroundColor: theme.colors.success }]}
          >
            <FileText size={15} color="#FFFFFF" />
            <Text style={styles.btnText}>Quick PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => void handleCopyQuick()}
            style={[styles.btn, { backgroundColor: theme.colors.surfaceElevated, borderWidth: 1, borderColor: theme.colors.cardBorder }]}
          >
            <Copy size={15} color={theme.colors.textPrimary} />
            <Text style={[styles.btnText, { color: theme.colors.textPrimary }]}>Copy Text</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder={language === 'ar' ? 'ابحث في سجل التقارير...' : 'Search saved reports...'}
        placeholderTextColor={theme.colors.textMuted}
        style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder, color: theme.colors.textPrimary }]}
      />

      <View style={styles.filterRow}>
        {(['all', 'pdf', 'txt'] as ReportFilter[]).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.chip,
              {
                backgroundColor: filter === f ? theme.colors.accentSoft : theme.colors.surface,
                borderColor: filter === f ? theme.accent : theme.colors.cardBorder,
              },
            ]}
          >
            <Text style={{ color: filter === f ? theme.accent : theme.colors.textSecondary, fontWeight: '700', fontSize: 12 }}>
              {f.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filteredReports.map((r) => (
        <View
          key={r.id}
          style={[styles.historyRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: theme.colors.textPrimary, fontWeight: '700', fontSize: 13 }}>{r.title}</Text>
            <Text style={{ color: theme.colors.textMuted, fontSize: 11 }}>
              {`${r.format.toUpperCase()} • ${new Date(r.createdAt).toLocaleString()}`}
            </Text>
          </View>
          <TouchableOpacity onPress={() => void Sharing.shareAsync(r.fileUri)} style={{ padding: 6 }}>
            <Share2 size={18} color={theme.accent} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDeleteReport(r)} style={{ padding: 6 }}>
            <Trash2 size={18} color={theme.colors.error} />
          </TouchableOpacity>
        </View>
      ))}

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.cardTitle, { color: theme.accent }]}>
          {language === 'ar' ? 'لقطات ومقارنة الجهاز' : 'Device Snapshots & Comparison'}
        </Text>
        <TouchableOpacity
          onPress={() => void handleSaveSnapshot()}
          style={[styles.btn, { backgroundColor: theme.accent }]}
        >
          <Text style={styles.btnText}>
            {language === 'ar' ? 'حفظ لقطة حالة الجهاز الحالية' : 'Save Current Device Snapshot'}
          </Text>
        </TouchableOpacity>
        {snapshots.map((snap) => (
          <TouchableOpacity
            key={snap.id}
            onPress={() => void handleCompareSnapshot(snap)}
            style={[styles.snapRow, { borderColor: theme.colors.cardBorder }]}
          >
            <Text style={{ color: theme.colors.textPrimary, fontSize: 13, fontWeight: '600' }}>
              {`${snap.label} (${new Date(snap.createdAt).toLocaleDateString()})`}
            </Text>
            <Text style={{ color: theme.accent, fontSize: 12, fontWeight: '700' }}>Compare →</Text>
          </TouchableOpacity>
        ))}
        {diffs && (
          <InfoCard
            title="Snapshot vs Current Device"
            rows={
              diffs.length > 0
                ? diffs.map((d) => ({ label: d.field, value: `${d.previous} → ${d.current}`, accent: true }))
                : [{ label: 'Status', value: 'No differences detected' }]
            }
          />
        )}
      </View>

      {tests.length > 0 && (
        <InfoCard
          title={language === 'ar' ? 'سجل الاختبارات التشخيصية' : 'Diagnostic Test History'}
          rows={tests.map((t) => ({
            label: `${t.testId} (${new Date(t.executedAt).toLocaleTimeString()})`,
            value: `${t.status} • ${t.resultSummary}`,
          }))}
        />
      )}

      {sessions.length > 0 && (
        <InfoCard
          title={language === 'ar' ? 'سجل جلسات الشحن' : 'Charging Session History'}
          rows={sessions.map((s) => ({
            label: `${s.chargingSource} (${new Date(s.startedAt).toLocaleDateString()})`,
            value: `${s.startLevel}% → ${s.endLevel ?? '…'}% | Max ${s.maxPowerWatts?.toFixed(1) ?? '—'} W`,
          }))}
        />
      )}
    </SectionScaffold>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  btnGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  filterRow: { flexDirection: 'row', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  historyRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  snapRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
