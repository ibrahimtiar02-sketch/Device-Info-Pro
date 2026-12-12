import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/hooks/useAppTheme';

export default function PrivacyPolicyScreen() {
  const { theme, language } = useAppTheme();

  const points =
    language === 'ar'
      ? [
          'جميع بيانات الجهاز وسجلات الاختبارات والشحن تُحفظ محلياً داخل قاعدة بيانات SQLite على جهازك فقط.',
          'لا يقوم التطبيق بجمع أي بيانات خفية أو رفع أي معلومات إلى خوادم خارجية دون طلب صريح منك.',
          'تُطلب الصلاحيات الحساسة (الموقع، الكاميرا، الميكروفون، البلوتوث) وقت استخدام الميزة فقط.',
          'لا يتم تسجيل الصوت أو التقاط الصور في الخلفية إطلاقاً.',
          'اختبار الاتصال الخارجي والـ External IP في قسم الشبكة يتم فقط عند ضغطك على زر الاختبار.',
        ]
      : [
          'All device telemetry, diagnostic results, and charging logs are stored locally in SQLite on your device.',
          'No hidden data collection, background tracking, or unauthorized uploads occur.',
          'Sensitive permissions (Location, Camera, Microphone, Bluetooth) are requested strictly on demand.',
          'No background audio recording or camera capture is ever performed.',
          'External IP / reachability checks only run when explicitly triggered by you.',
        ];

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.title, { color: theme.accent }]}>
          {language === 'ar' ? 'سياسة الخصوصية والأمان' : 'Privacy & Local-First Policy'}
        </Text>
        {points.map((p, idx) => (
          <Text key={idx} style={[styles.point, { color: theme.colors.textPrimary }]}>
            {`• ${p}`}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16 },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 12 },
  title: { fontSize: 16, fontWeight: '700' },
  point: { fontSize: 13, lineHeight: 20 },
});
