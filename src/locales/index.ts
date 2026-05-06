/**
 * Locales barrel export
 */

import { Language } from '../types';

export * from './ko';
export * from './ja';

import { ko, TranslationKey } from './ko';
import { ja } from './ja';

export type Translations = Record<TranslationKey, string>;

export interface LanguageTexts {
  ko: Translations;
  ja: Translations;
}

export const translations: LanguageTexts = {
  ko,
  ja,
};

/**
 * 번역 키를 현재 언어에 맞게 변환
 */
export const translate = (key: string, language: Language): string => {
  return translations[language][key as TranslationKey] || key;
};

