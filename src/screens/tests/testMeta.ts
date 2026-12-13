import type { ComponentType } from 'react';
import {
  Activity,
  Bluetooth,
  Camera,
  Compass,
  Cpu,
  Flashlight,
  Gauge,
  Grid3x3,
  Hand,
  HardDrive,
  Layers,
  Mic,
  Monitor,
  Navigation,
  Palette,
  Smartphone,
  Vibrate,
  Volume2,
  Wifi,
} from 'lucide-react-native';
import { DiagnosticStatus, DiagnosticTestDefinition } from '@/features/tests/testsCatalog';

export type IconType = ComponentType<{ size?: number; color?: string }>;

export const TEST_ICONS: Record<string, IconType> = {
  screen_color: Palette,
  dead_pixel: Monitor,
  touch: Grid3x3,
  multi_touch: Hand,
  microphone: Mic,
  speaker: Volume2,
  camera: Camera,
  flashlight: Flashlight,
  vibration: Vibrate,
  proximity: Smartphone,
  accelerometer: Activity,
  gyroscope: Gauge,
  compass: Compass,
  gps: Navigation,
  wifi_internet: Wifi,
  bluetooth: Bluetooth,
  cpu_performance: Cpu,
  ram: Layers,
  storage_rw: HardDrive,
  hardware_availability: Layers,
};

export const CATEGORY_ORDER: DiagnosticTestDefinition['category'][] = [
  'display',
  'touch',
  'audio_media',
  'sensors',
  'connectivity',
  'performance',
];

export const CATEGORY_LABELS: Record<DiagnosticTestDefinition['category'], { en: string; ar: string }> = {
  display: { en: 'Display', ar: 'الشاشة' },
  touch: { en: 'Touch', ar: 'اللمس' },
  audio_media: { en: 'Audio & Media', ar: 'الصوت والوسائط' },
  sensors: { en: 'Sensors', ar: 'المستشعرات' },
  connectivity: { en: 'Connectivity', ar: 'الاتصال' },
  performance: { en: 'Performance', ar: 'الأداء' },
};

export const STATUS_LABELS: Record<DiagnosticStatus, { en: string; ar: string }> = {
  Passed: { en: 'Passed', ar: 'ناجح' },
  Failed: { en: 'Failed', ar: 'فشل' },
  NotAvailable: { en: 'Not available', ar: 'غير متاح' },
  RequiresPermission: { en: 'Permission needed', ar: 'يتطلب صلاحية' },
  Skipped: { en: 'Skipped', ar: 'تم التخطي' },
  Inconclusive: { en: 'Inconclusive', ar: 'غير حاسم' },
};

/** Tests that finish on their own (no full-screen UI / no user judgement needed). */
export const AUTOMATIC_TEST_IDS = new Set([
  'proximity',
  'accelerometer',
  'gyroscope',
  'compass',
  'microphone',
  'camera',
  'gps',
  'wifi_internet',
  'bluetooth',
  'cpu_performance',
  'ram',
  'storage_rw',
  'hardware_availability',
]);
