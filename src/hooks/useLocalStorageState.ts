import { useCallback, useEffect, useState } from 'react';

export function useLocalStorageState<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return defaultValue;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return defaultValue;
      return JSON.parse(raw) as T;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota or storage restriction errors
    }
  }, [key, value]);

  const resetValue = useCallback(() => {
    setValue(defaultValue);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }, [defaultValue, key]);

  return [value, setValue, resetValue] as const;
}
