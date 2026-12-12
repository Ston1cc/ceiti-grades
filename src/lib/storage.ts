import { File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';

import type { Changes } from './changes';
import type { Report } from './parse';

const IDNP_KEY = 'idnp';
const cacheFile = () => new File(Paths.cache, 'report.json');

export interface Saved {
  report: Report;
  updatedAt: number;
  changes?: Changes | null;
}

export const getIdnp = () => SecureStore.getItemAsync(IDNP_KEY).catch(() => null);

export const saveIdnp = (value: string) =>
  SecureStore.setItemAsync(IDNP_KEY, value, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });

export async function readCache(): Promise<Saved | null> {
  try {
    const file = cacheFile();
    return file.exists ? (JSON.parse(await file.text()) as Saved) : null;
  } catch {
    return null;
  }
}

export function writeCache(saved: Saved) {
  try {
    const file = cacheFile();
    if (!file.exists) file.create();
    file.write(JSON.stringify(saved));
  } catch {
    // The cache is only a convenience.
  }
}

export async function clearAll() {
  await SecureStore.deleteItemAsync(IDNP_KEY);
  try {
    const file = cacheFile();
    if (file.exists) file.delete();
  } catch {
    // Nothing to delete.
  }
}
