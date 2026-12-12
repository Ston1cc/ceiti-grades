import type { Subject } from './averages';
import type { Changes } from './changes';
import type { PastSubject, Report } from './parse';

// Made-up data. No real student record belongs in this repository.

const SUBJECTS: Subject[] = [
  { id: 'mat', name: 'Matematica', group: 'liceu', marks: [6, 5, 7, 6], assessment: { kind: 'teza', mark: 7 } },
  { id: 'rom', name: 'Limba și literatura română', group: 'liceu', marks: [8, 9, 7], assessment: { kind: 'teza', mark: 8 } },
  { id: 'lst', name: 'Limba străină', group: 'liceu', marks: [10, 9, 10], },
  { id: 'inf', name: 'Informatica', group: 'liceu', marks: [9, 8, 10, 9], },
  { id: 'chi', name: 'Chimia', group: 'liceu', marks: [7, 8, 6], },
  { id: 'bio', name: 'Biologia', group: 'liceu', marks: [9, 8, 9], },
  { id: 'bd', name: 'Baze de date', group: 'spec', marks: [8, 9, 8, 7], assessment: { kind: 'examen' } },
  { id: 'web', name: 'Programare web', group: 'spec', marks: [10, 9, 10], },
  { id: 'test', name: 'Testarea programelor', group: 'spec', marks: [7, 8, 9], assessment: { kind: 'examen' } },
  { id: 'sec', name: 'Securitate informațională', group: 'spec', marks: [6, 7, 6], assessment: { kind: 'examen' } },
];

const past = (name: string, group: 'liceu' | 'spec', sem1: number, sem2: number): PastSubject => ({
  name,
  group,
  sem1,
  sem2,
  annual: Math.floor((sem1 + sem2) * 50) / 100,
});

export const SAMPLE_CHANGES: Changes = {
  at: Date.UTC(2026, 11, 10, 8),
  subjects: [
    { id: 'mat', name: 'Matematica', marks: [6] },
    { id: 'web', name: 'Programare web', marks: [10] },
  ],
  unexcused: 2,
  excused: 0,
};

export const SAMPLE_REPORT: Report = {
  year: 3,
  history: [
    {
      year: 1,
      subjects: [
        past('Matematica', 'liceu', 7.5, 7),
        past('Limba străină', 'liceu', 9, 9.5),
        past('Informatica', 'liceu', 8, 8.5),
        past('Algoritmi', 'spec', 7.4, 8.1),
      ],
    },
    {
      year: 2,
      subjects: [
        past('Matematica', 'liceu', 6.8, 6.4),
        past('Limba străină', 'liceu', 9.6, 9.5),
        past('Informatica', 'liceu', 8.7, 9),
        past('Programare orientată pe obiecte', 'spec', 8.2, 8.6),
      ],
    },
  ],
  semester: 1,
  subjects: SUBJECTS,
  absences: { excused: 3, unexcused: 8 },
};
