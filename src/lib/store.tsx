import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { fetchReport } from './ceiti';
import { readPasted, type Report } from './parse';
import { SAMPLE_REPORT } from './sample-data';
import { onSharedPage } from './shared-page';
import { clearAll, getIdnp, readCache, saveIdnp, writeCache } from './storage';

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
  importPage: (text: string) => void;
  showSample: () => void;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const Context = createContext<Store | null>(null);

export function GradesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ ...signedOut, mode: 'loading' });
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
      writeCache({ report, updatedAt });
      setState((s) => ({ ...s, report, updatedAt, refreshing: false }));
    } catch (error) {
      if (mine !== session.current) return;
      setState((s) => ({ ...s, refreshing: false, error: (error as Error).message }));
    }
  }, []);

  useEffect(() => {
    (async () => {
      const value = await getIdnp();
      const saved = await readCache();
      // The web app has no IDNP, only the last pasted grades.
      if (!value && !saved) {
        return setState((s) => (s.mode === 'loading' ? { ...signedOut, error: s.error } : s));
      }
      idnp.current = value;
      setState((s) =>
        s.report
          ? s
          : {
              ...signedOut,
              mode: 'live',
              report: saved?.report ?? null,
              updatedAt: saved?.updatedAt ?? null,
              error: s.error,
            },
      );
      await refresh();
    })();
  }, [refresh]);

  useEffect(
    () =>
      onSharedPage((page) => {
        try {
          const report = readPasted(page);
          const updatedAt = Date.now();
          writeCache({ report, updatedAt });
          setState({ ...signedOut, mode: 'live', report, updatedAt });
        } catch (error) {
          setState((s) => ({
            ...s,
            mode: s.mode === 'loading' ? 'signedOut' : s.mode,
            error: (error as Error).message,
          }));
        }
      }),
    [],
  );

  /** Throws with a readable message when the college rejects the IDNP. */
  const signIn = async (value: string) => {
    const report = await fetchReport(value);
    const updatedAt = Date.now();
    await saveIdnp(value);
    writeCache({ report, updatedAt });
    idnp.current = value;
    setState({ ...signedOut, mode: 'live', report, updatedAt });
  };

  /** Web: the grade page arrives through the clipboard. Throws with a readable message. */
  const importPage = (text: string) => {
    const report = readPasted(text);
    const updatedAt = Date.now();
    writeCache({ report, updatedAt });
    setState({ ...signedOut, mode: 'live', report, updatedAt });
  };

  const showSample = () => setState({ ...signedOut, mode: 'sample', report: SAMPLE_REPORT });

  const signOut = async () => {
    session.current += 1;
    idnp.current = null;
    await clearAll();
    setState(signedOut);
  };

  return (
    <Context value={{ ...state, signIn, importPage, showSample, refresh, signOut }}>{children}</Context>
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
