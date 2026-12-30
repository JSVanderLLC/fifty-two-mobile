import test from 'node:test';
import assert from 'node:assert/strict';
import { at, dayOf, DEFAULT_START, monday, pos, weekOf } from './dates.ts';

test('weeks start on Monday', () => {
  const mon = dayOf(new Date(2027, 0, 4)), sun = dayOf(new Date(2027, 0, 10));
  assert.equal(weekOf(mon), weekOf(sun));
  assert.equal(weekOf(mon - 1), weekOf(mon) - 1);
  assert.equal(monday(weekOf(sun)), mon);
});
test('default cycle: 4 Jan 2027 is week 1, the week before is week 52 of the cycle before', () => {
  assert.deepEqual(pos(weekOf(dayOf(new Date(2027, 0, 4))), DEFAULT_START), { cycle: 0, n: 1 });
  assert.deepEqual(pos(weekOf(dayOf(new Date(2026, 11, 30))), DEFAULT_START), { cycle: -1, n: 52 });
  assert.deepEqual(pos(weekOf(dayOf(new Date(2028, 0, 3))), DEFAULT_START), { cycle: 1, n: 1 });
});
test('at() is the inverse of pos()', () => {
  for (const w of [DEFAULT_START - 60, DEFAULT_START, DEFAULT_START + 51, DEFAULT_START + 52, DEFAULT_START + 200]) {
    const p = pos(w, DEFAULT_START);
    assert.equal(at(DEFAULT_START, p.cycle, p.n), w);
    assert.ok(p.n >= 1 && p.n <= 52);
  }
});
