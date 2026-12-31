import { useEffect } from 'react';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

export function useThemeSync() {
  const theme = usePreferencesStore((state) => state.theme);

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const isDark = theme === 'dark' || (theme === 'adaptive' && mediaQuery.matches);
      root.classList.toggle('dark', isDark);
    };

    applyTheme();

    const handleChange = () => {
      if (theme === 'adaptive') {
        applyTheme();
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);
}
