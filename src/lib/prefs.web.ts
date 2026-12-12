export async function loadPref<T>(key: string): Promise<T | null> {
  try {
    return JSON.parse(localStorage.getItem(`pref-${key}`) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

export function savePref(key: string, value: unknown) {
  try {
    localStorage.setItem(`pref-${key}`, JSON.stringify(value));
  } catch {
    // A preference that cannot be saved is asked again.
  }
}
