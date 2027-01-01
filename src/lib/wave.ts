// The mood check-in as numbers: a place on the colour line and how much the line moves.

/** The colour line: heavy and cool on the left, light and warm on the right. */
export const MOOD_STOPS = ['#39406B', '#4F7C9B', '#6FB3A4', '#B9CF8A', '#F2CD6B', '#F0996A'] as const;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** The colour at c (0 to 1). `white` (0 to 1) lightens it. */
export function moodColor(c: number, white = 0) {
  const x = clamp(c) * (MOOD_STOPS.length - 1), i = Math.min(MOOD_STOPS.length - 2, Math.floor(x)), f = x - i;
  const a = parseInt(MOOD_STOPS[i].slice(1), 16), b = parseInt(MOOD_STOPS[i + 1].slice(1), 16);
  const ch = (s: number) => { const v = ((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f; return Math.round(v + (255 - v) * clamp(white)); };
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

/** One feeling: c is the colour, m is the movement (0 still, 1 jagged). */
export type Feel = { c: number; m: number };
/** A day's check-in. `w` is the sky picture older versions saved; `more` holds up to two feelings underneath. */
export type Mood = { c: number; m?: number; w?: string; more?: Feel[] };
export const MAX_FEELS = 3;

// Five steps on each slider, in everyday words. Energy reads differently on a good day than on a hard one.
const MOODS = ['really low', 'low', 'okay', 'good', 'great'];
const ENERGY = { hard: ['calm', 'steady', 'unsettled', 'tense', 'wound up'], good: ['calm', 'steady', 'lively', 'fired up', 'buzzing'] };
// The feeling where the two meet: a row for each mood, calm to intense.
const FEELINGS = [
  ['drained', 'sad', 'hurt', 'overwhelmed', 'angry'],
  ['tired', 'down', 'uneasy', 'anxious', 'frustrated'],
  ['quiet', 'okay', 'restless', 'stressed', 'on edge'],
  ['peaceful', 'content', 'hopeful', 'motivated', 'excited'],
  ['grateful', 'happy', 'joyful', 'energized', 'thrilled'],
];
const band = (v: number) => Math.min(4, Math.floor(clamp(v) * 5));
export const moodName = (c: number) => MOODS[band(c)];
export const energyName = (f: Feel) => ENERGY[band(f.c) > 2 ? 'good' : 'hard'][band(f.m)];
export const feelingName = (f: Feel) => FEELINGS[band(f.c)][band(f.m)];

// Check-ins saved before movement existed picked a sky. Read each as a movement.
const SKY: Record<string, number> = { clear: 0.3, golden: 0.25, cloud: 0.4, fog: 0.12, rain: 0.6, storm: 0.9, snow: 0.1, night: 0.2 };
/** Every feeling of a day, the main one first. */
export function feelsOf(mood: Mood | undefined): Feel[] {
  if (!mood) return [];
  return [{ c: mood.c, m: mood.m ?? SKY[mood.w ?? ''] ?? 0.3 }, ...(mood.more ?? [])].slice(0, MAX_FEELS);
}
export function moodOf(feels: Feel[]): Mood {
  const [first, ...more] = feels.slice(0, MAX_FEELS);
  return more.length ? { c: first.c, m: first.m, more } : { c: first.c, m: first.m };
}
/** A word of the day's sentence. `feel` is set on the words that name a feeling; `end` is the punctuation after it. */
export type Word = { text: string; feel?: number; end?: string };
/** "Today I feel happy, but anxious underneath, and a little tired." */
export function sentence(feels: Feel[]): Word[] {
  const plain = (s: string): Word[] => s.split(' ').map(text => ({ text }));
  if (!feels.length) return plain('Today I feel…');
  const name = (i: number, end: string): Word => ({ text: feelingName(feels[i]), feel: i, end }), n = feels.length;
  const words = [...plain('Today I feel'), name(0, n > 1 ? ',' : '.')];
  // "but" when one is a good mood and the other is not.
  if (n > 1) words.push({ text: band(feels[0].c) > 2 === band(feels[1].c) > 2 ? 'and' : 'but' }, name(1, ''), { text: n > 2 ? 'underneath,' : 'underneath.' });
  if (n > 2) words.push(...plain('and a little'), name(2, '.'));
  return words;
}
export const describe = (feels: Feel[]) => sentence(feels).map(w => w.text + (w.end ?? '')).join(' ');

/**
 * The line as an SVG path across a box `width` wide, centred on `mid`.
 * Calm movement is a slow, low sine. More movement is faster, taller and sharper, with an uneven beat.
 */
export function wavePath(m: number, t: number, width: number, mid: number, scale = 1, phase = 0, steps = 64) {
  const k = clamp(m), amp = (2 + 24 * k) * scale, freq = 1.1 + 5.2 * k, speed = 0.5 + 2.4 * k, sharp = clamp((k - 0.55) / 0.4);
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, p = u * 2 * Math.PI * freq - t * speed + phase;
    const tri = (2 / Math.PI) * Math.asin(Math.sin(p));
    const base = (1 - sharp) * Math.sin(p) + sharp * tri * 1.15;
    const uneven = 1 + 0.5 * k * Math.sin(0.41 * p + 2 + t * 0.35), ripple = k * k * 0.38 * Math.sin(2.7 * p + 1.3);
    d += `${i ? 'L' : 'M'}${(-4 + u * (width + 8)).toFixed(1)} ${(mid + amp * (base * uneven + ripple)).toFixed(1)}`;
  }
  return d;
}
