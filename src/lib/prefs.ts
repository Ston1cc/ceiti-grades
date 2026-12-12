import { File, Paths } from 'expo-file-system';

const file = (key: string) => new File(Paths.document, `pref-${key}.json`);

export async function loadPref<T>(key: string): Promise<T | null> {
  try {
    const f = file(key);
    return f.exists ? (JSON.parse(await f.text()) as T) : null;
  } catch {
    return null;
  }
}

export function savePref(key: string, value: unknown) {
  try {
    const f = file(key);
    if (!f.exists) f.create();
    f.write(JSON.stringify(value));
  } catch {
    // A preference that cannot be saved is asked again.
  }
}
