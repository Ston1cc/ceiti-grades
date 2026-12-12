import { overallAverage, type Subject } from './averages';

/** Average before cutting, so that small gains still count while planning. */
const exact = (subjects: Subject[]) => {
  const values = subjects
    .filter((s) => s.marks.length)
    .map((s) => {
      const current = s.marks.reduce((a, b) => a + b, 0) / s.marks.length;
      const mark = s.assessment?.mark;
      if (mark === undefined) return current;
      return s.assessment?.kind === 'teza' ? (current + mark) / 2 : current * 0.6 + mark * 0.4;
    });
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
};

export interface Plan {
  steps: { id: string; name: string; tens: number }[];
  total: number;
  result: number | null;
  reached: boolean;
}

/** Fewest extra 10s for an overall target, always spent where they lift the most. */
export function planFor(subjects: Subject[], target: number, limit = 40): Plan {
  let trial = subjects;
  const added = new Map<string, number>();
  let total = 0;
  while ((overallAverage(trial) ?? 10) < target && total < limit) {
    let best: { id: string; next: Subject[]; value: number } | null = null;
    for (const subject of trial) {
      if (!subject.marks.length || (added.get(subject.id) ?? 0) >= 8) continue;
      const next = trial.map((s) => (s === subject ? { ...s, marks: [...s.marks, 10] } : s));
      const value = exact(next);
      if (value > (best?.value ?? exact(trial))) best = { id: subject.id, next, value };
    }
    if (!best) break;
    trial = best.next;
    added.set(best.id, (added.get(best.id) ?? 0) + 1);
    total += 1;
  }
  const result = overallAverage(trial);
  return {
    steps: subjects
      .filter((s) => added.has(s.id))
      .map((s) => ({ id: s.id, name: s.name, tens: added.get(s.id)! }))
      .sort((a, b) => b.tens - a.tens),
    total,
    result,
    reached: result !== null && result >= target,
  };
}
