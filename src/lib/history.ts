import { cut, overallAverage, subjectAverage, type Group } from './averages';
import { subjectKey, type Report } from './parse';

export interface SemesterPoint {
  year: number;
  semester: number;
  value: number;
  current?: boolean;
}

const mean = (values: number[]) =>
  values.length ? cut(values.reduce((a, b) => a + b, 0) / values.length) : null;

/** Finished semesters from the yearly tables, then the one in progress. */
export function semesterHistory(report: Report, group?: Group): SemesterPoint[] {
  const now = ((report.year ?? 1) - 1) * 2 + report.semester;
  const points: SemesterPoint[] = [];
  for (const past of report.history ?? []) {
    for (const semester of [1, 2]) {
      if ((past.year - 1) * 2 + semester >= now) continue;
      const value = mean(
        past.subjects
          .filter((s) => !group || s.group === group)
          .map((s) => (semester === 1 ? s.sem1 : s.sem2))
          .filter((v): v is number => v !== null),
      );
      if (value !== null) points.push({ year: past.year, semester, value });
    }
  }
  const value = overallAverage(report.subjects.filter((s) => !group || s.group === group));
  if (value !== null) {
    points.push({ year: report.year ?? 1, semester: report.semester, value, current: true });
  }
  return points;
}

/** One subject across the semesters in which it was graded. */
export function subjectHistory(report: Report, name: string): SemesterPoint[] {
  const wanted = subjectKey(name);
  const now = ((report.year ?? 1) - 1) * 2 + report.semester;
  const points: SemesterPoint[] = [];
  for (const past of report.history ?? []) {
    const found = past.subjects.find((s) => subjectKey(s.name) === wanted);
    for (const semester of [1, 2]) {
      const value = found && (semester === 1 ? found.sem1 : found.sem2);
      if (value && (past.year - 1) * 2 + semester < now) {
        points.push({ year: past.year, semester, value });
      }
    }
  }
  const current = report.subjects.find((s) => subjectKey(s.name) === wanted);
  const value = current ? subjectAverage(current) : null;
  if (value !== null) {
    points.push({ year: report.year ?? 1, semester: report.semester, value, current: true });
  }
  return points;
}
