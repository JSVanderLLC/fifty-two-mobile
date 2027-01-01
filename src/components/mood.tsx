import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Svg, { Defs, G, LinearGradient as Grad, Path, Stop } from 'react-native-svg';
import { useSideDrag } from '@/lib/drag';
import { useStore } from '@/lib/store';
import { describe, energyName, feelingName, feelsOf, MAX_FEELS, MOOD_STOPS, moodColor, moodName, moodOf, wavePath, type Feel } from '@/lib/wave';
import { useTheme } from '@/theme';
import { T } from './ui';

export { moodColor } from '@/lib/wave';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const tap = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };
// Where each feeling's line sits in the panel, top to bottom, as a share of its height.
const PLACES = [[0.5], [0.36, 0.68], [0.28, 0.54, 0.78]];
const START: Feel = { c: 0.5, m: 0.3 };
// What a newly added feeling starts as, so it is easy to tell from the one above it.
const ADDED: Feel[] = [{ c: 0.3, m: 0.7 }, { c: 0.5, m: 0.12 }];
const NAMES = ['Main feeling', 'Underneath', 'A little'];
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);

/** The feelings of a day as moving, layered waves. The only thing in the app that moves by itself. */
function Waves({ feels, height = 200 }: { feels: Feel[]; height?: number }) {
  const [w, setW] = useState(0), [t, setT] = useState(0);
  const still = useRef(false), began = useRef(Date.now()), ys = useRef<number[] | null>(null);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(v => { still.current = v; }, () => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', v => { still.current = v; });
    return () => sub.remove();
  }, []);
  // Only while this tab is showing, about 30 times a second.
  useFocusEffect(useCallback(() => {
    let raf = 0, last = 0;
    const step = () => {
      raf = requestAnimationFrame(step);
      const now = Date.now();
      if (now - last < 33 || still.current) return;
      last = now; setT((now - began.current) / 1000);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []));
  // Lines glide to their places. A new one rises in from below the panel.
  const to = PLACES[feels.length - 1];
  if (!ys.current) ys.current = [...to];
  ys.current.length = feels.length;
  for (let i = 0; i < feels.length; i++) {
    const y = ys.current[i] ?? 1.25;
    ys.current[i] = still.current || Math.abs(to[i] - y) < 0.002 ? to[i] : y + (to[i] - y) * 0.12;
  }
  const c0 = feels[0].c;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={describe(feels).filter(Boolean).join('. ')} onLayout={e => setW(e.nativeEvent.layout.width)}
      style={{ height, borderRadius: 26, overflow: 'hidden', marginTop: 14 }}>
      {/* The waves sit inside the backdrop: on the web a sibling drawn over the whole panel would cover them. */}
      <LinearGradient colors={[moodColor(c0, 0.78), moodColor(c0 + 0.08, 0.4)]} style={{ height }}>
      {w > 0 && (
        <Svg width={w} height={height}>
          <Defs>{feels.map((f, i) => (
            <Grad key={i} id={'feel' + i} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={moodColor(f.c + 0.05)} /><Stop offset="1" stopColor={moodColor(f.c - 0.16)} />
            </Grad>))}
          </Defs>
          {feels.map((f, i) => {
            const mid = ys.current![i] * height, line = wavePath(f.m, t, w, mid, 0.8, i * 1.7), close = `L${w + 4} ${height + 4}L-4 ${height + 4}Z`;
            return (
              <G key={i}>
                <Path d={line + close} fill={`url(#feel${i})`} fillOpacity={i ? 0.88 : 1} />
                {/* A second, slower swell inside the first, so the colour has depth. */}
                <Path d={wavePath(f.m, t * 0.6, w, mid + 10, 0.6, i * 1.7 + 2.2) + close} fill="#FFFFFF" fillOpacity={0.16} />
                <Path d={line} stroke={moodColor(f.c, 0.6)} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </G>);
          })}
        </Svg>)}
      </LinearGradient>
    </View>
  );
}

/** A slider whose heading says, in words, where the thumb is. */
function Slider({ label, word, ends, value, onChange, thumb, colors }: { label: string; word: string; ends: [string, string]; value: number; onChange: (v: number) => void; thumb: string; colors?: readonly string[] }) {
  const t = useTheme(), [w, setW] = useState(0), width = useRef(0); width.current = w;
  const slide = (p: { x: number }) => onChange(clamp(p.x / (width.current || 1)));
  const drag = useSideDrag({ onMove: slide, onTap: slide });
  return (
    <View style={{ marginTop: 12 }}>
      <T s={16} c={t.text2}>{label} <T s={16} w="600">{word}</T></T>
      <GestureDetector gesture={drag}>
        <View accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ text: word }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={e => onChange(clamp(value + (e.nativeEvent.actionName === 'increment' ? 0.1 : -0.1)))}
          onLayout={e => setW(e.nativeEvent.layout.width)} style={{ height: 44, justifyContent: 'center' }}>
          <View pointerEvents="none">
            {colors
              ? <LinearGradient colors={[colors[0], colors[1], ...colors.slice(2)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 20, borderRadius: 10 }} />
              : <View style={{ height: 20, borderRadius: 10, backgroundColor: t.track }} />}
            {w > 0 && <View style={{ position: 'absolute', top: -6, left: Math.max(0, Math.min(w - 32, value * w - 16)), width: 32, height: 32, borderRadius: 16, backgroundColor: thumb, borderWidth: 3, borderColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } }} />}
          </View>
        </View>
      </GestureDetector>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: -4 }}><T s={12} c={t.text2}>{ends[0]}</T><T s={12} c={t.text2}>{ends[1]}</T></View>
    </View>
  );
}

/**
 * Today's check-in. Two sliders, mood and energy, meet at one plain word for the feeling.
 * A second or third feeling can be added underneath, and only then do the extra controls appear.
 */
export function MoodCard({ day }: { day: number }) {
  const t = useTheme(), { data, change } = useStore(), saved = feelsOf(data.moods[day]), has = saved.length > 0;
  const feels = has ? saved : [START], [pick, setPick] = useState(0), sel = Math.min(pick, feels.length - 1), cur = feels[sel];
  const [main] = describe(feels);
  const write = (fn: (now: Feel[]) => Feel[]) => change(d => {
    const now = feelsOf(d.moods[day]);
    return { ...d, moods: { ...d.moods, [day]: moodOf(fn(now.length ? now : [START])) } };
  });
  const set = (patch: Partial<Feel>) => {
    // A small tick under the finger each time the word changes.
    if (feelingName({ ...cur, ...patch }) !== feelingName(cur)) tap();
    write(now => now.map((f, i) => (i === sel ? { ...f, ...patch } : f)));
  };
  const remove = (i: number) => { tap(); setPick(sel > i ? sel - 1 : sel === i ? 0 : sel); write(now => now.filter((_, j) => j !== i)); };
  return (
    <View>
      <T s={20} w="500">How does today feel?</T>
      <Waves feels={feels} height={180} />
      <T s={20} w="600" style={{ marginTop: 12 }}>{has ? main : 'I feel…'}</T>
      {/* The hint and the buttons share one row, so nothing moves under the finger on the first slide. */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 8, minHeight: 44 }}>
        {!has && <T s={14} c={t.text2}>Slide both until the word fits.</T>}
        {feels.length > 1 && feels.map((f, i) => {
          const on = i === sel, name = feelingName(f);
          return (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: on ? t.ink : t.track, backgroundColor: t.fill }}>
              <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${NAMES[i]}: ${name}`} onPress={() => { tap(); setPick(i); }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingLeft: 14 }}>
                <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: moodColor(f.c) }} />
                <T s={14} w={on ? '600' : '400'}>{upper(name)}</T>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${name}`} onPress={() => remove(i)} style={{ width: 40, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Svg width={12} height={12} viewBox="0 0 12 12"><Path d="M2 2l8 8M10 2l-8 8" stroke={t.text2} strokeWidth={1.8} strokeLinecap="round" /></Svg>
              </Pressable>
            </View>);
        })}
        {has && feels.length < MAX_FEELS && (
          <Pressable accessibilityRole="button" onPress={() => { tap(); setPick(feels.length); write(now => [...now, ADDED[now.length - 1]]); }}
            style={{ height: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.text3, justifyContent: 'center' }}>
            <T s={14} w="500">+ Add a feeling</T>
          </Pressable>)}
      </View>
      <Slider label="My mood is" word={moodName(cur.c)} ends={['Really low', 'Great']} value={cur.c} onChange={c => set({ c })} thumb={moodColor(cur.c)} colors={MOOD_STOPS} />
      <Slider label="Inside, I’m" word={energyName(cur)} ends={['Calm', 'Intense']} value={cur.m} onChange={m => set({ m })} thumb={t.ink} />
      {has && (
        <Pressable accessibilityRole="button" onPress={() => { setPick(0); change(d => { const moods = { ...d.moods }; delete moods[day]; return { ...d, moods }; }); }} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 6 }}>
          <T s={14} c={t.text2}>Clear today’s check-in</T>
        </Pressable>)}
    </View>
  );
}
