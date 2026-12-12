// Teza and exam formulas adapted from PlannerITI by JaggedGem
// (https://github.com/JaggedGem/PlannerITI, README states MIT).
// The exam weighting is not verified against an official CEITI source.

export type Group = 'liceu' | 'spec';

export interface Assessment {
  kind: 'teza' | 'examen';
  mark?: number;
}

export interface Subject {
  id: string;
  name: string;
  group: Group;
  marks: number[];
  assessment?: Assessment;
}

/** The college cuts to two decimals, it does not round. */
export const cut = (value: number) => Math.floor(value * 100 + 1e-7) / 100;

const mean = (values: number[]) =>
  values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null;

export function currentAverage(marks: number[]): number | null {
  const value = mean(marks);
  return value === null ? null : cut(value);
}

export function subjectAverage(subject: Pick<Subject, 'marks' | 'assessment'>): number | null {
  const current = currentAverage(subject.marks);
  const { assessment } = subject;
  if (current === null || assessment?.mark === undefined) return current;
  return assessment.kind === 'teza'
    ? cut((current + assessment.mark) / 2)
    : cut(current * 0.6 + assessment.mark * 0.4);
}

export function overallAverage(subjects: Subject[]): number | null {
  const values = subjects.map(subjectAverage).filter((v): v is number => v !== null);
  const value = mean(values);
  return value === null ? null : cut(value);
}

/** How many extra 10s lift the subject to the target. Null if 20 are not enough. */
export function tensNeeded(subject: Subject, target: number): number | null {
  for (let n = 0; n <= 20; n++) {
    const marks = [...subject.marks, ...Array<number>(n).fill(10)];
    const value = subjectAverage({ marks, assessment: subject.assessment });
    if (value !== null && value >= target) return n;
  }
  return null;
}

export const formatAverage = (value: number | null) => (value === null ? '-' : value.toFixed(2));
