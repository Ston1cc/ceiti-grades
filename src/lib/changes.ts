import type { Report } from './parse';

export interface Changes {
  at: number;
  subjects: { id: string; name: string; marks: number[]; exam?: number }[];
  unexcused: number;
  excused: number;
}

/** What appeared between two readings of the same semester. Null when nothing did. */
export function diffReports(previous: Report | undefined, next: Report, at: number): Changes | null {
  if (!previous || previous.semester !== next.semester || previous.year !== next.year) return null;
  const subjects: Changes['subjects'] = [];
  for (const subject of next.subjects) {
    const before = previous.subjects.find((s) => s.id === subject.id);
    const left = [...(before?.marks ?? [])];
    const marks = subject.marks.filter((mark) => {
      const found = left.indexOf(mark);
      if (found < 0) return true;
      left.splice(found, 1);
      return false;
    });
    const exam =
      subject.assessment?.mark !== before?.assessment?.mark ? subject.assessment?.mark : undefined;
    if (marks.length || exam !== undefined) {
      subjects.push({ id: subject.id, name: subject.name, marks, exam });
    }
  }
  const unexcused = Math.max(0, next.absences.unexcused - previous.absences.unexcused);
  const excused = Math.max(0, next.absences.excused - previous.absences.excused);
  return subjects.length || unexcused || excused ? { at, subjects, unexcused, excused } : null;
}
