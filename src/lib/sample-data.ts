import type { Subject } from './averages';
import type { Report } from './parse';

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

export const SAMPLE_REPORT: Report = {
  semester: 1,
  subjects: SUBJECTS,
  absences: { excused: 3, unexcused: 8 },
};
