import test from 'node:test';
import assert from 'node:assert/strict';
import { describe, energyName, feelingName, feelsOf, moodColor, moodName, moodOf, sentence, wavePath } from './wave.ts';

test('the colour line runs from the first stop to the last', () => {
  assert.equal(moodColor(0), 'rgb(57,64,107)');
  assert.equal(moodColor(1), 'rgb(240,153,106)');
  assert.equal(moodColor(5), moodColor(1));
  assert.equal(moodColor(0.5, 1), 'rgb(255,255,255)');
});

test('each slider has a word from end to end', () => {
  assert.equal(moodName(0), 'really low'); assert.equal(moodName(1), 'great');
  assert.equal(energyName({ c: 0.1, m: 0 }), 'calm'); assert.equal(energyName({ c: 0.1, m: 1 }), 'wound up');
  assert.equal(energyName({ c: 0.9, m: 1 }), 'buzzing');
});

test('every place on the two sliders has its own feeling', () => {
  const steps = [0, 0.25, 0.5, 0.75, 1], all = steps.flatMap(c => steps.map(m => feelingName({ c, m })));
  assert.ok(all.every(Boolean)); assert.equal(new Set(all).size, 25);
  assert.equal(feelingName({ c: 0.3, m: 0.7 }), 'anxious'); assert.equal(feelingName({ c: 0, m: 1 }), 'angry');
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
  const happy = { c: 0.85, m: 0.3 }, anxious = { c: 0.3, m: 0.7 }, tired = { c: 0.3, m: 0.1 };
  assert.equal(describe([]), 'Today I feel…');
  assert.equal(describe([happy]), 'Today I feel happy.');
  assert.equal(describe([happy, anxious]), 'Today I feel happy, but anxious underneath.');
  assert.equal(describe([tired, anxious]), 'Today I feel tired, and anxious underneath.');
  assert.equal(describe([happy, anxious, tired]), 'Today I feel happy, but anxious underneath, and a little tired.');
  assert.deepEqual(sentence([happy, anxious, tired]).filter(w => w.feel !== undefined).map(w => w.feel), [0, 1, 2]);
});

test('a still line stays near the middle and a jagged one swings wide', () => {
  const ys = (d: string) => d.split(/[ML]/).filter(Boolean).map(p => Number(p.split(' ')[1]));
  const spread = (d: string) => Math.max(...ys(d)) - Math.min(...ys(d));
  assert.ok(spread(wavePath(0, 0, 300, 100)) <= 4.1);
  assert.ok(spread(wavePath(1, 0, 300, 100)) > 30);
  assert.ok(!wavePath(1, 12.3, 300, 100).includes('NaN'));
});
