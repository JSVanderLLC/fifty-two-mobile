import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Svg, { Defs, G, LinearGradient as Grad, Path, Stop } from 'react-native-svg';
import { useSideDrag } from '@/lib/drag';
import { useStore } from '@/lib/store';
import { describe, feelsOf, MAX_FEELS, MOOD_STOPS, moodColor, moodOf, wavePath, type Feel } from '@/lib/wave';
import { useTheme } from '@/theme';
import { T } from './ui';

export { moodColor } from '@/lib/wave';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const tap = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };
// Where each feeling's line sits in the panel, top to bottom, as a share of its height.
const PLACES = [[0.5], [0.36, 0.68], [0.28, 0.54, 0.78]];
const START: Feel = { c: 0.5, m: 0.3 };
// What a newly added feeling starts as, so it is easy to tell from the one above it.
const ADDED: Feel[] = [{ c: 0.16, m: 0.84 }, { c: 0.5, m: 0.12 }];
const NAMES = ['Main feeling', 'Underneath', 'A trace'];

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

function Slider({ label, ends, value, onChange, thumb, colors }: { label: string; ends: [string, string]; value: number; onChange: (v: number) => void; thumb: string; colors?: readonly string[] }) {
  const t = useTheme(), [w, setW] = useState(0), width = useRef(0); width.current = w;
  const slide = (p: { x: number }) => onChange(clamp(p.x / (width.current || 1)));
  const drag = useSideDrag({ onMove: slide, onTap: slide });
  return (
    <View style={{ marginTop: 12 }}>
      <T s={13} w="600" c={t.text2} style={{ letterSpacing: 0.6 }}>{label.toUpperCase()}</T>
      <GestureDetector gesture={drag}>
        <View accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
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
 * Today's check-in. It starts as one feeling and two sliders: a colour, and how much the line moves.
 * A second or third feeling can be added underneath, and only then do the extra controls appear.
 */
export function MoodCard({ day }: { day: number }) {
  const t = useTheme(), { data, change } = useStore(), saved = feelsOf(data.moods[day]), has = saved.length > 0;
  const feels = has ? saved : [START], [pick, setPick] = useState(0), sel = Math.min(pick, feels.length - 1), cur = feels[sel];
  const [main, under] = describe(feels);
  const write = (fn: (now: Feel[]) => Feel[]) => change(d => {
    const now = feelsOf(d.moods[day]);
    return { ...d, moods: { ...d.moods, [day]: moodOf(fn(now.length ? now : [START])) } };
  });
  const set = (patch: Partial<Feel>) => write(now => now.map((f, i) => (i === sel ? { ...f, ...patch } : f)));
  return (
    <View>
      <T s={20} w="500">How does today feel?</T>
      <T s={14} c={t.text2} style={{ marginTop: 2 }}>{has ? 'Add another feeling only if today has one.' : 'Move the two sliders until the line looks like your day.'}</T>
      <Waves feels={feels} />
      <T w="600" style={{ marginTop: 12 }}>{has ? main : 'Not checked in yet'}</T>
      {has && !!under && <T s={14} c={t.text2}>{under}</T>}
      {has && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {feels.length > 1 && feels.map((f, i) => {
            const on = i === sel;
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={NAMES[i]} onPress={() => { tap(); setPick(i); }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1.5, borderColor: on ? t.ink : t.track, backgroundColor: t.fill }}>
                <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: moodColor(f.c) }} />
                <T s={14} w={on ? '600' : '400'}>{NAMES[i]}</T>
              </Pressable>);
          })}
          {feels.length < MAX_FEELS && (
            <Pressable accessibilityRole="button" onPress={() => { tap(); setPick(feels.length); write(now => [...now, ADDED[now.length - 1]]); }}
              style={{ height: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.text3, justifyContent: 'center' }}>
              <T s={14} w="500">+ Add a feeling</T>
            </Pressable>)}
        </View>)}
      <Slider label="Color" ends={['Heavy', 'Light']} value={cur.c} onChange={c => set({ c })} thumb={moodColor(cur.c)} colors={MOOD_STOPS} />
      <Slider label="Movement" ends={['Still', 'Jagged']} value={cur.m} onChange={m => set({ m })} thumb={t.ink} />
      {has && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, marginTop: 6 }}>
          {sel > 0 && (
            <Pressable accessibilityRole="button" onPress={() => { setPick(0); write(now => now.filter((_, i) => i !== sel)); }} style={{ minHeight: 44, justifyContent: 'center' }}>
              <T s={14} c={t.text2}>Remove this feeling</T>
            </Pressable>)}
          <Pressable accessibilityRole="button" onPress={() => { setPick(0); change(d => { const moods = { ...d.moods }; delete moods[day]; return { ...d, moods }; }); }} style={{ minHeight: 44, justifyContent: 'center' }}>
            <T s={14} c={t.text2}>Clear today’s check-in</T>
          </Pressable>
        </View>)}
    </View>
  );
}
