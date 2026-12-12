// Reads the grade page of api.ceiti.md. Approach adapted from PlannerITI by JaggedGem
// (https://github.com/JaggedGem/PlannerITI, README states MIT).
import type { Assessment, Group, Subject } from './averages';

export interface PastSubject {
  name: string;
  group: Group;
  sem1: number | null;
  sem2: number | null;
  annual: number | null;
}

export interface PastYear {
  year: number;
  subjects: PastSubject[];
}

export interface Report {
  /** Study year, 1 to 4. */
  year?: number;
  /** Group as written on the page, for example for the timetable. */
  className?: string;
  history?: PastYear[];
  /** Semester within the year, 1 or 2. */
  semester: number;
  subjects: Subject[];
  absences: { excused: number; unexcused: number };
}

export class PageError extends Error {}

const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** Lowercase without diacritics, so ş and ș compare equal. */
const key = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const rows = (html: string) =>
  [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((row) =>
    [...row[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((cell) => plain(cell[1])),
  );

const between = (html: string, from: string, to: string) => {
  const start = html.indexOf(`id="${from}"`);
  if (start < 0) return '';
  const end = html.indexOf(`id="${to}"`, start);
  return html.slice(start, end < 0 ? undefined : end);
};

/** Splits an accordion into [panel number, panel html] pairs. */
const panels = (html: string, prefix: string): [number, string][] => {
  const parts = html.split(new RegExp(`id="${prefix}(\\d+)"`));
  const result: [number, string][] = [];
  for (let i = 1; i < parts.length; i += 2) result.push([Number(parts[i]), parts[i + 1]]);
  return result;
};

const GENERAL = new Set(
  [
    'Matematica',
    'Limba și literatura română',
    'Limba și literatura romană',
    'Limba străină',
    'Informatica',
    'Chimia',
    'Biologia',
    'Fizica',
    'Fizica. Astronomia',
    'Geografia',
    'Istoria românilor și universală',
    'Educația fizică',
    'Educația pentru societate',
  ].map(key),
);

export const subjectKey = key;

const groupOf = (name: string): Group => (GENERAL.has(key(name)) ? 'liceu' : 'spec');

export function parseReport(html: string): Report {
  const personal = new Map(
    rows(between(html, 'date-personale', 'situatia-curenta')).map(([k, v]) => [key(k ?? ''), v]),
  );
  if (!personal.size) throw new PageError('Pagina nu conține note.');

  const year = ['i', 'ii', 'iii', 'iv'].indexOf(key(personal.get('anul de studii') ?? '')) + 1;

  const semesters = panels(between(html, 'situatia-curenta', 'note-1'), 'collaps3e').map(
    ([semester, content]) => {
      const absences = { excused: 0, unexcused: 0 };
      const found: { name: string; marks: number[] }[] = [];
      for (const [name, value] of rows(content)) {
        if (value === undefined) continue;
        const label = key(name);
        if (label === 'motivate') absences.excused = Number(value) || 0;
        else if (label === 'nemotivate') absences.unexcused = Number(value) || 0;
        else if (!['denumire', 'semestrul i', 'semestrul ii', 'bolnav', 'absente totale'].includes(label)) {
          const marks = value
            .split(/[,\s]+/)
            .filter((mark) => /^\d{1,2}(\.\d+)?$/.test(mark))
            .map(Number);
          found.push({ name, marks });
        }
      }
      return { semester, absences, found };
    },
  );

  // The latest semester that has marks, otherwise the first one.
  const current =
    [...semesters].reverse().find((s) => s.found.some((f) => f.marks.length)) ?? semesters[0];
  if (!current) throw new PageError('Nu am găsit situația curentă.');

  // Exam panels count semesters across all years, starting at collapse0.
  const absolute = (Math.max(year, 1) - 1) * 2 + current.semester;
  const assessments = new Map<string, Assessment>();
  for (const [index, content] of panels(between(html, 'note-1', 'note-2'), 'collapse')) {
    if (index + 1 !== absolute) continue;
    for (const [title, value] of rows(content)) {
      const match = title?.match(/^\((Teza|Examen)\)\s*(.+)$/i);
      if (!match) continue;
      const mark = Number(value);
      assessments.set(key(match[2]), {
        kind: key(match[1]) === 'teza' ? 'teza' : 'examen',
        mark: mark > 0 ? mark : undefined,
      });
    }
  }

  const number = (value: string | undefined) => (Number(value) > 0 ? Number(value) : null);
  const history = panels(between(html, 'note-2', 'note-3'), 'collaps2e').map(([index, content]) => ({
    year: index + 1,
    subjects: rows(content)
      .filter((cells) => cells.length >= 4 && !key(cells[0]).startsWith('denumirea'))
      .map(([name, sem1, sem2, annual]) => ({
        name,
        group: groupOf(name),
        sem1: number(sem1),
        sem2: number(sem2),
        annual: number(annual),
      })),
  }));

  return {
    year,
    className: personal.get('grupa'),
    history,
    semester: current.semester,
    absences: current.absences,
    subjects: current.found.map(({ name, marks }) => ({
      id: key(name).replace(/ /g, '-'),
      name,
      group: groupOf(name),
      marks,
      assessment: assessments.get(key(name)),
    })),
  };
}

/** Reads what the iOS Shortcut put on the clipboard: the grade page, plain or Base64. */
export function readPasted(text: string): Report {
  let html = text.trim();
  if (!html) throw new PageError('Clipboardul e gol. Rulează mai întâi Shortcut-ul.');
  if (!html.startsWith('<')) {
    try {
      const binary = atob(html.replace(/\s/g, ''));
      html = new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
    } catch {
      html = '';
    }
    // Ordinary words can decode as Base64 too, so the result has to look like a page.
    if (!/<[a-z!]/i.test(html)) {
      throw new PageError('Textul lipit nu vine din Shortcut. Verifică pasul "Base64 Encode".');
    }
  }
  if (!html.includes('id="date-personale"')) {
    throw new PageError('Pagina lipită nu conține note. Verifică IDNP-ul din Shortcut.');
  }
  return parseReport(html);
}
