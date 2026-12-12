import { useCallback, useEffect, useSyncExternalStore } from 'react';

import { loadPref, savePref } from '@/lib/prefs';

const values = new Map<string, unknown>();
const listeners = new Set<() => void>();
const loading = new Set<string>();

const publish = (key: string, value: unknown) => {
  values.set(key, value);
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** A choice that survives restarts. */
export function usePref<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(subscribe, () =>
    values.has(key) ? (values.get(key) as T) : fallback,
  );
  useEffect(() => {
    if (values.has(key) || loading.has(key)) return;
    loading.add(key);
    loadPref<T>(key).then((saved) => {
      if (saved !== null && !values.has(key)) publish(key, saved);
    });
  }, [key]);
  const set = useCallback(
    (next: T) => {
      publish(key, next);
      savePref(key, next);
    },
    [key],
  );
  return [value, set] as const;
}
