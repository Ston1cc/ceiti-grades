import assert from 'node:assert/strict';
import { test } from 'node:test';

import { overallAverage, subjectAverage, tensNeeded } from '../src/lib/averages.ts';

const subject = (marks, assessment) => ({ marks, assessment });

test('teza is averaged half and half', () => {
  assert.equal(subjectAverage(subject([4, 5, 7, 6], { kind: 'teza', mark: 6 })), 5.75);
});

test('exam weighs 40%', () => {
  assert.equal(subjectAverage(subject([8, 8], { kind: 'examen', mark: 9 })), 8.4);
});

test('cuts to two decimals instead of rounding', () => {
  assert.equal(subjectAverage(subject([9, 9, 8])), 8.66);
  assert.equal(overallAverage([subject([7]), subject([8]), subject([8])]), 7.66);
});

test('subjects without marks are left out', () => {
  assert.equal(overallAverage([subject([]), subject([10])]), 10);
  assert.equal(overallAverage([]), null);
});

test('counts the 10s needed for a target', () => {
  assert.equal(tensNeeded(subject([5, 6, 8, 7], { kind: 'teza', mark: 8 }), 7.75), 2);
});
