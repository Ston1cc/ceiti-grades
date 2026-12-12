import assert from 'node:assert/strict';
import { test } from 'node:test';

import { diffReports } from '../src/lib/changes.ts';
import { planFor } from '../src/lib/goals.ts';
import { semesterHistory, subjectHistory } from '../src/lib/history.ts';
import { buildWeek, matchGroup, nextSlot, schoolMonday, weekParity, isoDate } from '../src/lib/orar.ts';
import { parseReport } from '../src/lib/parse.ts';

const row = (...cells) => `<tr>${cells.map((c) => `<td><p>${c}</p></td>`).join('')}</tr>`;
const page = (marks) => `<div id="date-personale"><table><tr><th>Anul de studii</th><td>II</td></tr><tr><th>Grupa</th><td>X-9999a</td></tr></table></div>
<div id="situatia-curenta"><div id="collaps3e1"><table>${row('Matematica', marks)}</table></div></div>
<div id="note-1"></div><div id="note-2"><div id="collaps2e0"><table>
<tr><th>Denumirea Obiectelor</th><th>Nota semestru I</th><th>Nota semestru II</th><th>Nota anuala</th></tr>
${row('Matematica', '7.00', '8.00', '7.50')}${row('Algoritmi', '9.00', '', '9.00')}
</table></div></div><div id="note-3"></div>`;

test('reads group and past years, and builds the history', () => {
  const report = parseReport(page('6, 8'));
  assert.equal(report.className, 'X-9999a');
  assert.deepEqual(semesterHistory(report).map((p) => p.value), [8, 8, 7]);
  assert.deepEqual(semesterHistory(report, 'liceu').map((p) => p.value), [7, 8, 7]);
  assert.deepEqual(subjectHistory(report, 'Matematica').map((p) => p.value), [7, 8, 7]);
});

test('finds only what is new', () => {
  const before = parseReport(page('6, 8'));
  assert.equal(diffReports(before, parseReport(page('6, 8')), 1), null);
  assert.deepEqual(diffReports(before, parseReport(page('6, 8, 8, 10')), 1).subjects[0].marks, [8, 10]);
  assert.equal(diffReports(undefined, before, 1), null);
});

test('plans the fewest 10s for a target', () => {
  const subjects = [
    { id: 'a', name: 'A', group: 'liceu', marks: [6, 6] },
    { id: 'b', name: 'B', group: 'liceu', marks: [9] },
  ];
  const plan = planFor(subjects, 8);
  assert.equal(plan.reached, true);
  assert.deepEqual(plan.steps.map((s) => s.id), ['a']);
  assert.equal(planFor(subjects, 7).total, 0);
  assert.equal(planFor(subjects, 10).reached, false);
});

test('builds a week with parity, subgroups and replacements', () => {
  const reference = { parity: 'even', weekOf: '2026-11-02' };
  assert.equal(weekParity('2026-11-02', reference), 'even');
  assert.equal(weekParity('2026-11-09', reference), 'odd');
  assert.equal(weekParity('2026-12-14', reference), 'even');
  assert.equal(isoDate(schoolMonday(new Date(2026, 11, 12))), '2026-12-14');
  assert.equal(matchGroup([{ id: '1', name: 'X-9999' }], 'X-9999a').id, '1');

  const l = (cardId, name, extra = {}) => ({ cardId, subject: { name }, teachers: ['T'], classrooms: ['1'], ...extra });
  const week = buildWeek({
    periods: [{ number: 1, startTime: '08:00', endTime: '09:20' }, { number: 2, startTime: '09:30', endTime: '10:50' }],
    settings: { currentWeek: reference },
    days: { monday: { 1: { both: [l('c1', 'Chimia')] }, 2: { odd: [l('c2', 'Doar impar')], even: [l('c3', 'Doar par')] } } },
    changes: [{ cardId: 'c1', cells: [l('c1', 'Chimia', { change: 'replaced' }), l('c9', 'Fizica', { change: 'replacement' })] }],
  }, '2026-12-14');

  assert.deepEqual(week.days.monday.map((s) => s.lessons.map((x) => x.subject)), [['Fizica'], ['Doar par']]);
  assert.equal(week.days.monday[0].lessons[0].instead, 'Chimia');
  const next = nextSlot(week, '', new Date(2026, 11, 14, 9, 25));
  assert.equal(next.slot.period, 2);
  assert.equal(next.now, false);
});
