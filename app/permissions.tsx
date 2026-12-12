import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { useAppTheme } from '@/hooks/useAppTheme';

export default function PermissionsManagerScreen() {
  const { theme, dict, language } = useAppTheme();

  const { data } = useQuery({
    queryKey: ['security-permissions'],
    queryFn: () => DeviceInfoProNative.getSecurityInfo(),
  });

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      {data && (
        <InfoCard
          title={dict.menu.permissions}
          rows={data.permissionStates.map((p) => ({
            label: p.name,
            value: p.status,
            accent: p.status === 'Granted',
          }))}
        />
      )}

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>
          {language === 'ar'
            ? 'يمكنك تعديل أو سحب أي صلاحية في أي وقت من إعدادات نظام Android.'
            : 'You can grant or revoke any permission at any time in Android System Settings.'}
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => void Linking.openSettings()}
          style={[styles.btn, { backgroundColor: theme.accent }]}
        >
          <Text style={styles.btnText}>
            {language === 'ar' ? 'فتح إعدادات التطبيق في النظام' : 'Open Android App Settings'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 14 },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 12 },
  btn: { paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
