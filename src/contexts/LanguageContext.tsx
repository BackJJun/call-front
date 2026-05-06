import { createContext, useState, ReactNode } from 'react';
import { Language } from '../types';
import { translations } from '../locales';
import { formatTime, formatDate, formatDateTime } from '../utils';
import { STORAGE_KEYS } from '../constants';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
  formatTime: (time: string) => string;
  formatDate: (date: string) => string;
  formatDateTime: (dateTime: string) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    // 로컬 스토리지에서 언어 설정 가져오기
    const savedLanguage = localStorage.getItem(STORAGE_KEYS.LANGUAGE) as Language;
    return savedLanguage || 'ko';
  });

  const setLanguage = (newLanguage: Language) => {
    setLanguageState(newLanguage);
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, newLanguage);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.ko] || key;
  };

  // 포맷 함수들을 래핑하여 현재 언어를 전달
  const formatTimeWithLanguage = (time: string): string => {
    return formatTime(time, language);
  };

  const formatDateWithLanguage = (date: string): string => {
    return formatDate(date, language);
  };

  const formatDateTimeWithLanguage = (dateTime: string): string => {
    return formatDateTime(dateTime, language);
  };

  return (
    <LanguageContext.Provider 
      value={{ 
        language, 
        setLanguage, 
        t, 
        formatTime: formatTimeWithLanguage, 
        formatDate: formatDateWithLanguage, 
        formatDateTime: formatDateTimeWithLanguage 
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

