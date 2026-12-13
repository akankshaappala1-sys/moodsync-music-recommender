import { useEffect } from 'react';
import { useLocalStorageState } from './useLocalStorageState';

export type ThemeMode = 'light' | 'dark';

export function useTheme() {
  const [theme, setTheme] = useLocalStorageState<ThemeMode>('moodsync_theme', 'light');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return { theme, toggleTheme };
}
