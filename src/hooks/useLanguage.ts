import { useTranslation } from 'react-i18next';
import { useCallback } from 'react';
import { changeLanguage, supportedLanguages, getCurrentLanguage } from '@/i18n';

/**
 * Hook for language management.
 * Language preference is stored locally on the device.
 */
export function useLanguage() {
  const { i18n, t } = useTranslation();

  const currentLanguage = i18n.language;

  const setLanguage = useCallback(async (languageCode: string) => {
    await changeLanguage(languageCode);
  }, []);

  const getCurrentLanguageInfo = useCallback(() => {
    return supportedLanguages.find((lang) => lang.code === currentLanguage);
  }, [currentLanguage]);

  const getNextLanguage = useCallback(() => {
    const currentIndex = supportedLanguages.findIndex(
      (lang) => lang.code === currentLanguage
    );
    const nextIndex = (currentIndex + 1) % supportedLanguages.length;
    return supportedLanguages[nextIndex];
  }, [currentLanguage]);

  const cycleLanguage = useCallback(async () => {
    const nextLang = getNextLanguage();
    await setLanguage(nextLang.code);
  }, [getNextLanguage, setLanguage]);

  return {
    currentLanguage,
    currentLanguageInfo: getCurrentLanguageInfo(),
    supportedLanguages,
    setLanguage,
    cycleLanguage,
    getNextLanguage,
    t,
  };
}
