import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { PanResponder, Platform, Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as Grad, Path, Rect, Stop } from 'react-native-svg';
import { useStore } from '@/lib/store';
import { useTheme } from '@/theme';
import { T } from './ui';

// The colour line: heavy and cool on the left, light and warm on the right.
export const MOOD_STOPS = ['#39406B', '#4F7C9B', '#6FB3A4', '#B9CF8A', '#F2CD6B', '#F0996A'] as const;
export function moodColor(c: number) {
  const x = Math.max(0, Math.min(1, c)) * (MOOD_STOPS.length - 1), i = Math.min(MOOD_STOPS.length - 2, Math.floor(x)), f = x - i;
  const a = parseInt(MOOD_STOPS[i].slice(1), 16), b = parseInt(MOOD_STOPS[i + 1].slice(1), 16);
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

// Small drawn skies. A picture can say what a word cannot.
export const WEATHER: { id: string; name: string; sky: [string, string] }[] = [
  { id: 'clear', name: 'Clear', sky: ['#7FB7E6', '#CFE6F5'] },
  { id: 'golden', name: 'Golden', sky: ['#F3B36B', '#F9E2B8'] },
  { id: 'cloud', name: 'Cloudy', sky: ['#9EAAB8', '#D5DBE2'] },
  { id: 'fog', name: 'Fog', sky: ['#B9BDC1', '#E2E3E3'] },
  { id: 'rain', name: 'Rain', sky: ['#5E6F85', '#9AA8B8'] },
  { id: 'storm', name: 'Storm', sky: ['#2F3547', '#5B6178'] },
  { id: 'snow', name: 'Snow', sky: ['#C3D0DE', '#EEF2F6'] },
  { id: 'night', name: 'Night', sky: ['#141A33', '#39406B'] },
];
const cloud = (x: number, y: number, s: number) => `M${x} ${y}a${6 * s} ${6 * s} 0 0 1 ${6 * s} ${-9 * s}a${9 * s} ${9 * s} 0 0 1 ${17 * s} ${-2 * s}a${7 * s} ${7 * s} 0 0 1 ${5 * s} ${11 * s}z`;
export function Sky({ id, size = 64 }: { id: string; size?: number }) {
  const w = WEATHER.find(x => x.id === id) ?? WEATHER[0], g = 'sky' + w.id;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs><Grad id={g} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={w.sky[0]} /><Stop offset="1" stopColor={w.sky[1]} /></Grad></Defs>
      <Rect width="64" height="64" fill={`url(#${g})`} />
      {w.id === 'clear' && <Circle cx="44" cy="20" r="9" fill="#FFF6D6" />}
      {w.id === 'golden' && <><Circle cx="32" cy="46" r="13" fill="#FFF1C9" /><Rect y="46" width="64" height="18" fill="#C9824A" /></>}
      {w.id === 'cloud' && <><Path d={cloud(10, 34, 1.1)} fill="#F4F6F8" /><Path d={cloud(30, 46, 0.9)} fill="#E6EAEE" /></>}
      {w.id === 'fog' && [22, 32, 42, 52].map((y, i) => <Rect key={y} x={i % 2 ? 6 : 14} y={y} width={44} height={4} rx={2} fill="#FFFFFF" opacity={0.65} />)}
      {w.id === 'rain' && <><Path d={cloud(14, 30, 1.2)} fill="#CBD3DC" />{[20, 30, 40].map(x => <Path key={x} d={`M${x} 38l-4 12`} stroke="#DDE6F0" strokeWidth={2.4} strokeLinecap="round" />)}</>}
      {w.id === 'storm' && <><Path d={cloud(12, 28, 1.3)} fill="#8C92A6" /><Path d="M34 30l-8 13h7l-4 12 12-16h-7l5-9z" fill="#F7D774" /></>}
      {w.id === 'snow' && <><Path d={cloud(14, 28, 1.2)} fill="#FFFFFF" />{[[20, 40], [32, 46], [44, 40], [26, 54], [40, 54]].map(([x, y]) => <Circle key={x + '-' + y} cx={x} cy={y} r={2.2} fill="#FFFFFF" />)}</>}
      {w.id === 'night' && <><Path d="M44 14a12 12 0 1 0 8 20a10 10 0 0 1 -8 -20z" fill="#F3EBC8" />{[[14, 16], [24, 30], [12, 42], [34, 48]].map(([x, y]) => <Circle key={x + '-' + y} cx={x} cy={y} r={1.3} fill="#FFFFFF" />)}</>}
    </Svg>
  );
}

/** Today's check-in: a place on the colour line and a sky. Either one alone is enough. */
export function MoodCard({ day }: { day: number }) {
  const t = useTheme(), { data, change } = useStore(), m = data.moods[day], [w, setW] = useState(0);
  const width = useRef(0); width.current = w;
  const set = (patch: Partial<{ c: number; w: string }>) => change(d => ({ ...d, moods: { ...d.moods, [day]: { c: d.moods[day]?.c ?? 0.5, w: d.moods[day]?.w ?? '', ...patch } } }));
  const setRef = useRef(set); setRef.current = set;
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: e => setRef.current({ c: Math.max(0, Math.min(1, e.nativeEvent.locationX / (width.current || 1))) }),
    onPanResponderMove: e => setRef.current({ c: Math.max(0, Math.min(1, e.nativeEvent.locationX / (width.current || 1))) }),
  })).current;
  return (
    <View>
      <T s={20} w="500">How does today feel?</T>
      <T s={14} c={t.text2} style={{ marginTop: 2 }}>Slide to a colour, pick a sky. No words needed.</T>
      <View accessible accessibilityRole="adjustable" accessibilityLabel="Mood colour" accessibilityValue={{ min: 0, max: 100, now: Math.round((m?.c ?? 0.5) * 100) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e => set({ c: Math.max(0, Math.min(1, (m?.c ?? 0.5) + (e.nativeEvent.actionName === 'increment' ? 0.1 : -0.1))) })}
        onLayout={e => setW(e.nativeEvent.layout.width)} {...pan.panHandlers} style={{ height: 44, justifyContent: 'center', marginTop: 12 }}>
        <View pointerEvents="none">
          <LinearGradient colors={[...MOOD_STOPS]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 20, borderRadius: 10 }} />
          {m && w > 0 && <View style={{ position: 'absolute', top: -6, left: Math.max(0, Math.min(w - 32, m.c * w - 16)), width: 32, height: 32, borderRadius: 16, backgroundColor: moodColor(m.c), borderWidth: 3, borderColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } }} />}
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10, marginHorizontal: -4 }} contentContainerStyle={{ gap: 6, paddingHorizontal: 4, paddingVertical: 4 }}>
        {WEATHER.map(x => {
          const on = m?.w === x.id;
          return (
            <Pressable key={x.id} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={x.name}
              onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); set({ w: on ? '' : x.id }); }} style={{ alignItems: 'center', gap: 4 }}>
              <View style={{ padding: 3, borderRadius: 19, borderWidth: 2, borderColor: on ? t.ink : 'transparent' }}>
                <View style={{ borderRadius: 14, overflow: 'hidden' }}><Sky id={x.id} /></View>
              </View>
              <T s={12} w={on ? '600' : '400'} c={on ? t.text : t.text2}>{x.name}</T>
            </Pressable>);
        })}
      </ScrollView>
      {m && <Pressable accessibilityRole="button" onPress={() => change(d => { const moods = { ...d.moods }; delete moods[day]; return { ...d, moods }; })} style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }}><T s={14} c={t.text2}>Clear today’s check-in</T></Pressable>}
    </View>
  );
}
