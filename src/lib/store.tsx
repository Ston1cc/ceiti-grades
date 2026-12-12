import { File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';

import { fetchReport } from './ceiti';
import type { Report } from './parse';
import { SAMPLE_REPORT } from './sample-data';

const IDNP_KEY = 'idnp';
// Keychain and file storage do not exist in the browser preview.
const native = Platform.OS !== 'web';

const cacheFile = () => new File(Paths.cache, 'report.json');

interface Saved {
  report: Report;
  updatedAt: number;
}

async function readCache(): Promise<Saved | null> {
  try {
    const file = cacheFile();
    return file.exists ? (JSON.parse(await file.text()) as Saved) : null;
  } catch {
    return null;
  }
}

function writeCache(saved: Saved) {
  try {
    const file = cacheFile();
    if (!file.exists) file.create();
    file.write(JSON.stringify(saved));
  } catch {
    // The cache is only a convenience.
  }
}

function clearCache() {
  try {
    const file = cacheFile();
    if (file.exists) file.delete();
  } catch {
    // Nothing to delete.
  }
}

interface State {
  mode: 'loading' | 'signedOut' | 'live' | 'sample';
  report: Report | null;
  updatedAt: number | null;
  refreshing: boolean;
  error: string | null;
}

const signedOut: State = {
  mode: 'signedOut',
  report: null,
  updatedAt: null,
  refreshing: false,
  error: null,
};

interface Store extends State {
  signIn: (idnp: string) => Promise<void>;
  showSample: () => void;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const Context = createContext<Store | null>(null);

export function GradesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ ...signedOut, mode: native ? 'loading' : 'signedOut' });
  const idnp = useRef<string | null>(null);
  // Bumped on sign out, so a late reply cannot bring the grades back.
  const session = useRef(0);

  const refresh = useCallback(async () => {
    const value = idnp.current;
    if (!value) return;
    const mine = session.current;
    setState((s) => ({ ...s, refreshing: true, error: null }));
    try {
      const report = await fetchReport(value);
      if (mine !== session.current) return;
      const updatedAt = Date.now();
      if (native) writeCache({ report, updatedAt });
      setState((s) => ({ ...s, report, updatedAt, refreshing: false }));
    } catch (error) {
      if (mine !== session.current) return;
      setState((s) => ({ ...s, refreshing: false, error: (error as Error).message }));
    }
  }, []);

  useEffect(() => {
    if (!native) return;
    (async () => {
      const value = await SecureStore.getItemAsync(IDNP_KEY).catch(() => null);
      if (!value) return setState(signedOut);
      idnp.current = value;
      const saved = await readCache();
      setState({
        ...signedOut,
        mode: 'live',
        report: saved?.report ?? null,
        updatedAt: saved?.updatedAt ?? null,
      });
      await refresh();
    })();
  }, [refresh]);

  /** Throws with a readable message when the college rejects the IDNP. */
  const signIn = async (value: string) => {
    const report = await fetchReport(value);
    const updatedAt = Date.now();
    if (native) {
      await SecureStore.setItemAsync(IDNP_KEY, value, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
      writeCache({ report, updatedAt });
    }
    idnp.current = value;
    setState({ ...signedOut, mode: 'live', report, updatedAt });
  };

  const showSample = () => setState({ ...signedOut, mode: 'sample', report: SAMPLE_REPORT });

  const signOut = async () => {
    session.current += 1;
    idnp.current = null;
    if (native) {
      await SecureStore.deleteItemAsync(IDNP_KEY);
      clearCache();
    }
    setState(signedOut);
  };

  return (
    <Context value={{ ...state, signIn, showSample, refresh, signOut }}>{children}</Context>
  );
}

export function useGrades() {
  const store = use(Context);
  if (!store) throw new Error('useGrades needs GradesProvider');
  return store;
}

/** For screens that only exist once there is a report. */
export function useReport() {
  const { report } = useGrades();
  if (!report) throw new Error('No report loaded');
  return report;
}
