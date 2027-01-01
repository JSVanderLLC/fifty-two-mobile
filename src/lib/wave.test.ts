import test from 'node:test';
import assert from 'node:assert/strict';
import { describe, feelsOf, moodColor, moodOf, moveName, toneName, wavePath } from './wave.ts';

test('the colour line runs from the first stop to the last', () => {
  assert.equal(moodColor(0), 'rgb(57,64,107)');
  assert.equal(moodColor(1), 'rgb(240,153,106)');
  assert.equal(moodColor(5), moodColor(1));
  assert.equal(moodColor(0.5, 1), 'rgb(255,255,255)');
});

test('names cover the whole range', () => {
  assert.equal(toneName(0), 'heavy'); assert.equal(toneName(1), 'bright');
  assert.equal(moveName(0), 'still'); assert.equal(moveName(0.99), 'jagged'); assert.equal(moveName(1), 'jagged');
});

test('a check-in saved with a sky still reads as one feeling', () => {
  assert.deepEqual(feelsOf({ c: 0.2, w: 'storm' }), [{ c: 0.2, m: 0.9 }]);
  assert.deepEqual(feelsOf({ c: 0.2, w: '' }), [{ c: 0.2, m: 0.3 }]);
  assert.deepEqual(feelsOf(undefined), []);
});

test('feelings round trip, and never more than three', () => {
  const f = [{ c: 0.8, m: 0.3 }, { c: 0.1, m: 0.9 }, { c: 0.5, m: 0.1 }, { c: 0.4, m: 0.4 }];
  assert.deepEqual(feelsOf(moodOf(f)), f.slice(0, 3));
  assert.deepEqual(moodOf(f.slice(0, 1)), { c: 0.8, m: 0.3 });
});

test('a day reads in plain words', () => {
  assert.deepEqual(describe([{ c: 0.85, m: 0.3 }]), ['Bright and flowing', '']);
  assert.deepEqual(describe([{ c: 0.85, m: 0.3 }, { c: 0.1, m: 0.9 }]), ['Bright and flowing', 'With something heavy and jagged underneath.']);
});

test('a still line stays near the middle and a jagged one swings wide', () => {
  const ys = (d: string) => d.split(/[ML]/).filter(Boolean).map(p => Number(p.split(' ')[1]));
  const spread = (d: string) => Math.max(...ys(d)) - Math.min(...ys(d));
  assert.ok(spread(wavePath(0, 0, 300, 100)) <= 4.1);
  assert.ok(spread(wavePath(1, 0, 300, 100)) > 30);
  assert.ok(!wavePath(1, 12.3, 300, 100).includes('NaN'));
});
