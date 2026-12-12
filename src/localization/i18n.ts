import { I18nManager } from 'react-native';
import { AppLanguage } from '@/types/common';
import { ar } from './ar';
import { en } from './en';

const dictionaries = { ar, en } as const;

export function getDictionary(lang: AppLanguage) {
  return dictionaries[lang];
}

export function applyRtlDirection(lang: AppLanguage): boolean {
  const shouldBeRtl = lang === 'ar';
  if (I18nManager.isRTL !== shouldBeRtl) {
    I18nManager.allowRTL(shouldBeRtl);
    I18nManager.forceRTL(shouldBeRtl);
    return true;
  }
  return false;
}
