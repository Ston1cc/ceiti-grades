// Browser storage: less protected than the iOS Keychain.
import type { Saved } from './storage';

const IDNP_KEY = 'idnp';
const CACHE_KEY = 'report';

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const getIdnp = async () => read(IDNP_KEY);

export const saveIdnp = async (value: string) => localStorage.setItem(IDNP_KEY, value);

export async function readCache(): Promise<Saved | null> {
  try {
    return JSON.parse(read(CACHE_KEY) ?? 'null') as Saved | null;
  } catch {
    return null;
  }
}

export function writeCache(saved: Saved) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(saved));
  } catch {
    // The cache is only a convenience.
  }
}

export async function clearAll() {
  localStorage.removeItem(IDNP_KEY);
  localStorage.removeItem(CACHE_KEY);
}
