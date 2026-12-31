import * as Haptics from 'expo-haptics';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { monday, short } from '@/lib/dates';
import { useSideDrag } from '@/lib/drag';
import { type Habit, live as runs, score, useStore } from '@/lib/store';
import { useTheme } from '@/theme';
import { T } from './ui';

export type Span = { a: number; b: number };

/**
 * The 52 weeks of one cycle in four rows of 13. Tap a week to pick it;
 * drag sideways across weeks (rows included) to pick a stretch.
 */
export function CycleGrid({ first, cur, sel, onSel }: { first: number; cur: number; sel: Span; onSel: (s: Span) => void }) {
  const t = useTheme(), { data } = useStore();
  const [drag, setDrag] = useState<Span | null>(null);
  // The week under the finger. It lifts as soon as it is touched, so it is clear the drag can start there.
  const [held, setHeld] = useState<number | null>(null);
  const geo = useRef({ w: 0, rows: [0, 0, 0, 0].map(() => ({ top: 0, y: 0, h: 0 })), anchor: 0, last: -1 });
  const live = useRef({ first, onSel }); live.current = { first, onSel };
  const weekAt = (px: number, ry: number) => {
    const g = geo.current;
    let row = 0, best = Infinity;
    g.rows.forEach((r, i) => { const y = r.top + r.y, d = ry < y ? y - ry : ry > y + r.h ? ry - y - r.h : 0; if (d < best) { best = d; row = i; } });
    const col = Math.max(0, Math.min(12, Math.floor((px / (g.w || 1)) * 13)));
    return live.current.first + row * 13 + col;
  };
  const span = (w: number): Span => ({ a: Math.min(geo.current.anchor, w), b: Math.max(geo.current.anchor, w) });
  const pull = useSideDrag({
    onDown: p => setHeld(weekAt(p.x, p.y)), onUp: () => setHeld(null),
    onStart: p => { geo.current.anchor = weekAt(p.x, p.y); geo.current.last = -1; if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); },
    onMove: p => {
      const w = weekAt(p.x, p.y);
      if (w !== geo.current.last) { geo.current.last = w; if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); setHeld(w); setDrag(span(w)); }
    },
    onEnd: ok => { if (ok) live.current.onSel(span(geo.current.last)); setDrag(null); },
  });
  const shown = drag ?? sel;
  // Habits that run for a set stretch get a thin line under their weeks, so a planned stretch shows before it is ticked.
  const lanes = stretches(data.habits, first);
  return (
    <GestureDetector gesture={pull}>
    <View onLayout={e => { geo.current.w = e.nativeEvent.layout.width; }} style={{ marginTop: 4 }}>
      {[0, 1, 2, 3].map(q => (
        <View key={q} onLayout={e => { geo.current.rows[q].top = e.nativeEvent.layout.y; }}>
          <T s={14} c={t.text2} style={{ marginTop: 14, marginBottom: 6 }}>Weeks {q * 13 + 1} to {q * 13 + 13}, from {short(monday(first + q * 13))}</T>
          <View onLayout={e => { geo.current.rows[q].y = e.nativeEvent.layout.y; geo.current.rows[q].h = e.nativeEvent.layout.height; }} style={{ flexDirection: 'row' }}>
            {Array.from({ length: 13 }, (_, i) => {
              const k = q * 13 + i + 1, wk = first + k - 1, s = score(data, wk), isNow = wk === cur, on = wk >= shown.a && wk <= shown.b;
              const up = held === wk || (drag != null && wk === geo.current.anchor);
              return (
                <Lift key={k} up={up}>
                <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`Week ${k}, ${s.done} of ${s.total} done`}
                  onPress={() => onSel({ a: wk, b: wk })} style={{ alignItems: 'center', paddingHorizontal: 1.5, paddingVertical: 3, borderRadius: 9, backgroundColor: on ? t.inkSoft : 'transparent' }}>
                  <View style={{ width: '100%', height: 44, borderRadius: 7, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: wk < cur ? t.inkSoft : t.track, borderWidth: up ? 2 : isNow ? 1.5 : 0, borderColor: t.ink }}>
                    {wk <= cur && <View style={{ height: `${Math.round(s.f * 100)}%`, backgroundColor: t.ink }} />}
                  </View>
                  {lanes.map((h, li) => <View key={h.id} style={{ alignSelf: 'stretch', height: 3, marginTop: 2, marginHorizontal: -1.5, backgroundColor: runs(h, wk) ? t.ink : 'transparent', opacity: [1, 0.6, 0.35][li] }} />)}
                  <T s={11} c={isNow || on ? t.text : t.text2} w={isNow ? '700' : '400'} style={{ marginTop: 3 }}>{k}</T>
                </Pressable>
                </Lift>);
            })}
          </View>
        </View>
      ))}
    </View>
    </GestureDetector>
  );
}

/** A week that grows and rises a little while the finger is on it. It turns solid, so what it covers does not show through. */
function Lift({ up, children }: { up: boolean; children: ReactNode }) {
  const t = useTheme(), v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(v, { toValue: up ? 1 : 0, useNativeDriver: Platform.OS !== 'web', speed: 40, bounciness: up ? 10 : 0 }).start(); }, [up, v]);
  return (
    <Animated.View style={{ flex: 1, zIndex: up ? 2 : 0, borderRadius: 9, backgroundColor: up ? t.page : 'transparent', transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }] }}>
      {children}
    </Animated.View>);
}

/** Up to three habits with an end week that overlap this cycle, oldest first. */
export const stretches = (habits: Habit[], first: number) => habits.filter(h => h.ended != null && h.from <= first + 51 && h.ended > first).slice(0, 3);
