// The college timetable. Public, readable from the app and from the browser.
// Call shapes follow PlannerITI and the college's own site.
const BASE = 'https://api.orar.ceiti.md/trpc';

export const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'] as const;
export type DayKey = (typeof DAYS)[number];
type Parity = 'odd' | 'even';

export interface Group {
  id: string;
  name: string;
}

interface RawLesson {
  cardId?: string;
  change?: 'cancelled' | 'replaced' | 'replacement' | 'added';
  subject?: { name?: string };
  teachers?: string[];
  classrooms?: string[];
  classes?: { groups?: { name?: string; entireClass?: boolean }[] }[];
}

export interface Lesson {
  subject: string;
  teacher: string;
  room: string;
  /** Empty for the whole class. */
  subgroup: string;
  cancelled?: boolean;
  /** Subject that this lesson replaces. */
  instead?: string;
  added?: boolean;
}

export interface Slot {
  period: number;
  start: string;
  end: string;
  lessons: Lesson[];
}

export interface Week {
  weekOf: string;
  parity: Parity;
  days: Record<DayKey, Slot[]>;
}

export interface RawWeek {
  periods: { number: number; startTime: string; endTime: string }[];
  settings: { currentWeek?: { parity?: Parity; weekOf?: string } };
  days: Partial<Record<DayKey, Record<string, Partial<Record<'both' | Parity, RawLesson[]>>>>>;
  changes: {
    cardId: string | null;
    day?: DayKey;
    period?: number;
    weeks?: 'both' | Parity;
    cells: RawLesson[];
  }[];
}

const pad = (n: number) => String(n).padStart(2, '0');
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Monday of the school week to show: at the weekend, the coming one. */
export function schoolMonday(now: Date): Date {
  const day = now.getDay();
  const shift = day === 6 ? 2 : day === 0 ? 1 : 1 - day;
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + shift);
}

export function weekParity(monday: string, reference?: { parity?: Parity; weekOf?: string }): Parity {
  if (!reference?.weekOf || !reference.parity) return 'odd';
  const weeks = Math.round((Date.parse(monday) - Date.parse(reference.weekOf)) / 604_800_000);
  const flipped: Parity = reference.parity === 'even' ? 'odd' : 'even';
  return weeks % 2 === 0 ? reference.parity : flipped;
}

const lesson = (raw: RawLesson): Lesson => {
  const group = raw.classes?.[0]?.groups?.[0];
  return {
    subject: raw.subject?.name ?? 'Lecție',
    teacher: raw.teachers?.join(', ') ?? '',
    room: raw.classrooms?.join(', ') ?? '',
    subgroup: group && !group.entireClass ? (group.name ?? '') : '',
  };
};

/** Cells of one changed card: a replaced lesson is folded into its replacement. */
const changed = (cells: RawLesson[]): Lesson[] =>
  cells.flatMap((cell, i) => {
    if (cell.change === 'replaced' && cells[i + 1]?.change === 'replacement') return [];
    const before = cells[i - 1];
    return [
      {
        ...lesson(cell),
        cancelled: cell.change === 'cancelled' || cell.change === 'replaced',
        instead:
          cell.change === 'replacement' && before?.change === 'replaced'
            ? before.subject?.name
            : undefined,
        added: cell.change === 'added' || cell.change === 'replacement',
      },
    ];
  });

export function buildWeek(raw: RawWeek, weekOf: string): Week {
  const parity = weekParity(weekOf, raw.settings.currentWeek);
  const byCard = new Map(raw.changes.filter((c) => c.cardId).map((c) => [c.cardId, c.cells]));
  const days = {} as Week['days'];

  for (const day of DAYS) {
    days[day] = raw.periods.flatMap((period) => {
      const cell = raw.days[day]?.[String(period.number)] ?? {};
      const lessons = [...(cell.both ?? []), ...(cell[parity] ?? [])].flatMap((l) => {
        const cells = l.cardId ? byCard.get(l.cardId) : undefined;
        return cells ? changed(cells) : [lesson(l)];
      });
      for (const change of raw.changes) {
        const here = change.cardId === null && change.day === day && change.period === period.number;
        if (here && (change.weeks === 'both' || change.weeks === parity)) {
          lessons.push(...changed(change.cells));
        }
      }
      return lessons.length
        ? [{ period: period.number, start: period.startTime, end: period.endTime, lessons }]
        : [];
    });
  }
  return { weekOf, parity, days };
}

export const forSubgroup = (slots: Slot[], subgroup: string): Slot[] =>
  slots
    .map((slot) => ({
      ...slot,
      lessons: slot.lessons.filter((l) => !subgroup || !l.subgroup || l.subgroup === subgroup),
    }))
    .filter((slot) => slot.lessons.length);

/** The lesson going on or coming next, looking through the rest of the week. */
export function nextSlot(week: Week, subgroup: string, now: Date) {
  const today = isoDate(now);
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const monday = new Date(`${week.weekOf}T12:00:00`);
  for (const [index, day] of DAYS.entries()) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const iso = isoDate(date);
    if (iso < today) continue;
    const slot = forSubgroup(week.days[day], subgroup).find(
      (s) => (iso > today || s.end > time) && s.lessons.some((l) => !l.cancelled),
    );
    if (slot) return { day, today: iso === today, now: iso === today && slot.start <= time, slot };
  }
  return null;
}

/** The grade page may add a letter to the group ("X-1234a"); the timetable does not. */
export const matchGroup = (groups: Group[], className: string | undefined) =>
  groups.find((g) => g.name === className) ??
  groups.find((g) => g.name === className?.replace(/[a-z]+$/, ''));

async function call<T>(procedure: string, input?: unknown): Promise<T> {
  const body =
    input === undefined ? { json: null, meta: { values: ['undefined'], v: 1 } } : { json: input };
  const query = encodeURIComponent(JSON.stringify({ 0: body }));
  const response = await fetch(`${BASE}/${procedure}?batch=1&input=${query}`);
  if (!response.ok) throw new Error(`orar ${response.status}`);
  const [first] = await response.json();
  if (!first?.result) throw new Error('orar reply');
  return first.result.data.json as T;
}

interface Active {
  importId: string;
  periods: RawWeek['periods'];
}

export async function fetchGroups(): Promise<Group[]> {
  const { importId } = await call<Active>('schedule.active');
  const items = await call<Group[]>('schedule.items', { importId, kind: 'group' });
  return items.map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchWeek(groupId: string, now: Date): Promise<Week> {
  const weekOf = isoDate(schoolMonday(now));
  const [active, settings] = await Promise.all([
    call<Active>('schedule.active'),
    call<RawWeek['settings']>('settings.public'),
  ]);
  const input = { importId: active.importId, kind: 'group', id: groupId };
  const [schedule, replacements] = await Promise.all([
    call<{ days: RawWeek['days'] }>('schedule.get', input),
    call<{ changes: RawWeek['changes'] }>('schedule.replacements', { ...input, weekOf }),
  ]);
  return buildWeek(
    { periods: active.periods, settings, days: schedule.days, changes: replacements.changes },
    weekOf,
  );
}
