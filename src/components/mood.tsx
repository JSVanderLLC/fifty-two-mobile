import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Svg, { Defs, G, LinearGradient as Grad, Path, Stop } from 'react-native-svg';
import { useSideDrag } from '@/lib/drag';
import { useStore } from '@/lib/store';
import { describe, energyName, feelingName, feelsOf, MAX_FEELS, MOOD_STOPS, moodColor, moodName, moodOf, sentence, wavePath, type Feel } from '@/lib/wave';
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

/** The feelings of a day as moving, layered waves. The only thing in the app that moves by itself. */
function Waves({ feels, height = 200, sel, onPick }: { feels: Feel[]; height?: number; /** The feeling being edited, and a tap on a wave to edit that one. */ sel: number; onPick: (i: number) => void }) {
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
    <Pressable accessibilityRole="image" accessibilityLabel={describe(feels)} onLayout={e => setW(e.nativeEvent.layout.width)}
      // A tap picks the wave under the finger: the lowest one whose line is above the touch.
      onPress={e => { const y = e.nativeEvent.locationY / height; let k = 0; ys.current?.forEach((at, i) => { if (y >= at - 0.06) k = i; }); onPick(k); }}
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
                {/* With more than one feeling, the one being edited has the brighter, heavier line. */}
                <Path d={line} stroke={moodColor(f.c, feels.length > 1 && i === sel ? 0.85 : 0.6)} strokeWidth={feels.length > 1 && i === sel ? 4 : 2.5} strokeOpacity={feels.length > 1 && i !== sel ? 0.6 : 1} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </G>);
          })}
        </Svg>)}
      </LinearGradient>
    </Pressable>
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

/** The day in one sentence. With more than one feeling, tapping a feeling word picks the one the sliders change. */
function Sentence({ feels, sel, onPick }: { feels: Feel[]; sel: number; onPick: (i: number) => void }) {
  const t = useTheme(), many = feels.length > 1;
  return (
    // One line of room per feeling, so a longer word that wraps does not push the sliders.
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', columnGap: 6, marginTop: 12, minHeight: feels.length * 32 }}>
      {sentence(feels).map(({ text, feel, end }, i) => {
        // The waves already read the whole sentence aloud, so the joining words stay silent.
        if (feel === undefined) return <View key={i} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><T s={23} c={t.text2}>{text}</T></View>;
        const on = feel === sel;
        return (
          <View key={i} style={{ flexDirection: 'row' }}>
            <Pressable disabled={!many} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={text} accessibilityHint={many ? 'Changes this feeling with the sliders' : undefined} hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }} onPress={() => onPick(feel)}>
              <T s={23} w={on ? '700' : '500'}>{text}</T>
              <View style={{ height: 4, borderRadius: 2, marginTop: -4, backgroundColor: moodColor(feels[feel].c), opacity: on ? 1 : 0.4 }} />
            </Pressable>
            {!!end && <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><T s={23} c={t.text2}>{end}</T></View>}
          </View>);
      })}
    </View>
  );
}

/**
 * Today's check-in. Two sliders, mood and energy, meet at one plain word, set in a sentence about the day.
 * A second or third feeling can be added underneath, and only then do the extra controls appear.
 */
export function MoodCard({ day }: { day: number }) {
  const t = useTheme(), { data, change } = useStore(), saved = feelsOf(data.moods[day]), has = saved.length > 0;
  const feels = has ? saved : [START], [pick, setPick] = useState(0), sel = Math.min(pick, feels.length - 1), cur = feels[sel];
  const write = (fn: (now: Feel[]) => Feel[]) => change(d => {
    const now = feelsOf(d.moods[day]);
    return { ...d, moods: { ...d.moods, [day]: moodOf(fn(now.length ? now : [START])) } };
  });
  const set = (patch: Partial<Feel>) => {
    // A small tick under the finger each time the word changes.
    if (feelingName({ ...cur, ...patch }) !== feelingName(cur)) tap();
    write(now => now.map((f, i) => (i === sel ? { ...f, ...patch } : f)));
  };
  const remove = (i: number) => { tap(); setPick(0); write(now => now.filter((_, j) => j !== i)); };
  return (
    <View>
      <T s={20} w="500">How does today feel?</T>
      <Waves feels={feels} height={160} sel={sel} onPick={i => { if (i !== sel) tap(); setPick(i); }} />
      <Sentence feels={saved} sel={sel} onPick={i => { tap(); setPick(i); }} />
      {/* The hint and the actions share one row, so nothing moves under the finger on the first slide. */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 22, minHeight: 44 }}>
        {!has && <T s={14} c={t.text2}>Slide both until the word fits.</T>}
        {has && feels.length < MAX_FEELS && (
          <Pressable accessibilityRole="button" onPress={() => { tap(); setPick(feels.length); write(now => [...now, ADDED[now.length - 1]]); }} style={{ height: 44, justifyContent: 'center' }}>
            <T s={14} w="600">+ Add a feeling</T>
          </Pressable>)}
        {feels.length > 1 && (
          <Pressable accessibilityRole="button" onPress={() => remove(sel)} style={{ height: 44, justifyContent: 'center' }}>
            <T s={14} c={t.text2}>Remove “{feelingName(cur)}”</T>
          </Pressable>)}
      </View>
      {feels.length > 1 && <T s={13} c={t.text2} style={{ marginTop: -6 }}>Tap a feeling in the sentence to change it.</T>}
      <Slider label="My mood is" word={moodName(cur.c)} ends={['Really low', 'Great']} value={cur.c} onChange={c => set({ c })} thumb={moodColor(cur.c)} colors={MOOD_STOPS} />
      <Slider label="Inside, I’m" word={energyName(cur)} ends={['Calm', 'Intense']} value={cur.m} onChange={m => set({ m })} thumb={t.ink} />
      {has && (
        <Pressable accessibilityRole="button" onPress={() => { setPick(0); change(d => { const moods = { ...d.moods }; delete moods[day]; return { ...d, moods }; }); }} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 6 }}>
          <T s={14} c={t.text2}>Clear today’s check-in</T>
        </Pressable>)}
    </View>
  );
}
