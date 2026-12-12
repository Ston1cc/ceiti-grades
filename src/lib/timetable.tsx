import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import { fetchGroups, fetchWeek, matchGroup, type Group, type Week } from './orar';
import { loadPref, savePref } from './prefs';
import { useGrades } from './store';

interface State {
  group: Group | null;
  subgroup: string;
  week: Week | null;
  groups: Group[];
  loading: boolean;
  error: boolean;
}

interface Timetable extends State {
  choose: (group: Group) => void;
  setSubgroup: (subgroup: string) => void;
  reload: () => void;
}

const Context = createContext<Timetable | null>(null);

export function TimetableProvider({ children }: { children: ReactNode }) {
  const className = useGrades().report?.className;
  const [state, setState] = useState<State>({
    group: null,
    subgroup: '',
    week: null,
    groups: [],
    loading: true,
    error: false,
  });

  /** Shows the saved week at once, then replaces it with a fresh one. */
  const load = useCallback(async (group: Group | null) => {
    if (!group) return setState((s) => ({ ...s, loading: false }));
    setState((s) => ({ ...s, loading: true, error: false }));
    try {
      const week = await fetchWeek(group.id, new Date());
      savePref('week', { groupId: group.id, week });
      setState((s) => (s.group?.id === group.id ? { ...s, week, loading: false } : s));
    } catch {
      setState((s) => ({ ...s, loading: false, error: true }));
    }
  }, []);

  useEffect(() => {
    (async () => {
      const [saved, subgroup, cached, groups] = await Promise.all([
        loadPref<Group>('group'),
        loadPref<string>('subgroup'),
        loadPref<{ groupId: string; week: Week }>('week'),
        fetchGroups().catch(() => [] as Group[]),
      ]);
      // Timetable ids change with every new timetable, so match the saved one by name.
      const group = matchGroup(groups, saved?.name ?? className) ?? saved;
      setState((s) => ({
        ...s,
        groups,
        group,
        subgroup: subgroup ?? '',
        week: cached && cached.groupId === group?.id ? cached.week : null,
        error: !groups.length,
      }));
      await load(group);
    })();
  }, [className, load]);

  const choose = (group: Group) => {
    savePref('group', group);
    savePref('subgroup', '');
    setState((s) => ({ ...s, group, subgroup: '', week: null }));
    load(group);
  };
  const setSubgroup = (subgroup: string) => {
    savePref('subgroup', subgroup);
    setState((s) => ({ ...s, subgroup }));
  };

  return (
    <Context value={{ ...state, choose, setSubgroup, reload: () => load(state.group) }}>
      {children}
    </Context>
  );
}

export function useTimetable() {
  const value = use(Context);
  if (!value) throw new Error('useTimetable needs TimetableProvider');
  return value;
}
