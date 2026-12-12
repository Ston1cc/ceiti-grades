import assert from 'node:assert/strict';
import { test } from 'node:test';

import { PageError, parseReport, readPasted } from '../src/lib/parse.ts';

// Invented page with the same markup as the college one.
const row = (name, value) => `<tr><td><p>${name}</p></td><td><p>${value}</p></td></tr>`;
const page = `
<div id="date-personale"><table><tr><th>Anul de studii</th><td>II</td></tr></table></div>
<div id="situatia-curenta">
  <div id="collaps3e1"><table>
    <tr><th>Denumire</th><th>Note</th></tr>
    ${row('Matematica', '6, 7, m, a, 8')}
    ${row('Programarea vizuală', '9, 10')}
    ${row('Educaţia fizică', 'a')}
    <tr><th>Absențe totale</th><th>5 </th></tr>
    <tr><td><i>Bolnav</i></td><td><i>0</i></td></tr>
    <tr><td><i>Motivate</i></td><td><i>2</i></td></tr>
    <tr><td><i>Nemotivate</i></td><td><i>3</i></td></tr>
  </table></div>
  <div id="collaps3e2"><table>${row('Matematica', '')}</table></div>
</div>
<div id="note-1">
  <div id="collapse0"><table>${row('(Teza) Matematica', '2.00')}</table></div>
  <div id="collapse2"><table>
    ${row('(Teza) Matematica', '9.00')}
    ${row('(Examen) Programarea vizuală', '---')}
  </table></div>
</div>
<div id="note-2"></div>`;

test('reads the latest semester that has marks', () => {
  const report = parseReport(page);
  assert.equal(report.semester, 1);
  assert.deepEqual(report.absences, { excused: 2, unexcused: 3 });
  assert.deepEqual(
    report.subjects.map((s) => [s.name, s.group, s.marks]),
    [
      ['Matematica', 'liceu', [6, 7, 8]],
      ['Programarea vizuală', 'spec', [9, 10]],
      ['Educaţia fizică', 'liceu', []],
    ],
  );
});

test('matches teze and exams of the same semester across years', () => {
  const [math, visual] = parseReport(page).subjects;
  assert.deepEqual(math.assessment, { kind: 'teza', mark: 9 });
  assert.deepEqual(visual.assessment, { kind: 'examen', mark: undefined });
});

test('rejects a page without student data', () => {
  assert.throws(() => parseReport('<p>error</p>'), PageError);
});

test('reads a pasted page, plain or Base64 with line breaks', () => {
  const full = page.replace('<div id="date-personale">', '<div id="date-personale">\n');
  const encoded = Buffer.from(full, 'utf8').toString('base64').replace(/(.{76})/g, '$1\r\n');
  assert.deepEqual(readPasted(encoded), parseReport(full));
  assert.deepEqual(readPasted(full), parseReport(full));
});

test('explains a wrong paste', () => {
  assert.throws(() => readPasted('  '), /gol/);
  assert.throws(() => readPasted('salut lume!'), /Shortcut/);
  assert.throws(() => readPasted('text gresit'), /Base64/);
  assert.throws(() => readPasted(Buffer.from('<p>x</p>').toString('base64')), /IDNP/);
});
