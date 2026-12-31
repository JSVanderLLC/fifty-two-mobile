import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { PanResponder, Platform, Pressable, View } from 'react-native';
import { monday, short } from '@/lib/dates';
import { score, useStore } from '@/lib/store';
import { useTheme } from '@/theme';
import { T } from './ui';

export type Span = { a: number; b: number };

/**
 * The 52 weeks of one cycle in four rows of 13. Tap a week to pick it;
 * drag sideways across weeks (rows included) to pick a stretch.
 */
export function CycleGrid({ first, cur, sel, onSel }: { first: number; cur: number; sel: Span; onSel: (s: Span) => void }) {
  const t = useTheme(), { data } = useStore(), box = useRef<View>(null);
  const [drag, setDrag] = useState<Span | null>(null);
  const geo = useRef({ x: 0, y: 0, w: 0, rows: [0, 0, 0, 0].map(() => ({ top: 0, y: 0, h: 0 })), anchor: 0, last: -1 });
  const live = useRef({ first, onSel }); live.current = { first, onSel };
  const measure = () => box.current?.measureInWindow((x, y, w) => { geo.current.x = x; geo.current.y = y; geo.current.w = w; });
  const weekAt = (px: number, py: number) => {
    const g = geo.current, ry = py - g.y;
    let row = 0, best = Infinity;
    g.rows.forEach((r, i) => { const y = r.top + r.y, d = ry < y ? y - ry : ry > y + r.h ? ry - y - r.h : 0; if (d < best) { best = d; row = i; } });
    const col = Math.max(0, Math.min(12, Math.floor(((px - g.x) / (g.w || 1)) * 13)));
    return live.current.first + row * 13 + col;
  };
  const span = (w: number): Span => ({ a: Math.min(geo.current.anchor, w), b: Math.max(geo.current.anchor, w) });
  const pan = useRef(PanResponder.create({
    // Sideways movement starts a selection; up and down still scrolls the page.
    onMoveShouldSetPanResponder: (_, s) => Math.abs(s.dx) > 8 && Math.abs(s.dx) > Math.abs(s.dy) * 1.2,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (_, s) => { geo.current.anchor = weekAt(s.x0, s.y0); geo.current.last = -1; },
    onPanResponderMove: (_, s) => {
      const w = weekAt(s.moveX, s.moveY);
      if (w !== geo.current.last) { geo.current.last = w; if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); setDrag(span(w)); }
    },
    onPanResponderRelease: (_, s) => { live.current.onSel(span(weekAt(s.moveX, s.moveY))); setDrag(null); },
    onPanResponderTerminate: () => setDrag(null),
  })).current;
  const shown = drag ?? sel;
  return (
    <View ref={box} onLayout={measure} onTouchStart={measure} {...pan.panHandlers} style={{ marginTop: 4 }}>
      {[0, 1, 2, 3].map(q => (
        <View key={q} onLayout={e => { geo.current.rows[q].top = e.nativeEvent.layout.y; }}>
          <T s={14} c={t.text2} style={{ marginTop: 14, marginBottom: 6 }}>Weeks {q * 13 + 1} to {q * 13 + 13}, from {short(monday(first + q * 13))}</T>
          <View onLayout={e => { geo.current.rows[q].y = e.nativeEvent.layout.y; geo.current.rows[q].h = e.nativeEvent.layout.height; }} style={{ flexDirection: 'row' }}>
            {Array.from({ length: 13 }, (_, i) => {
              const k = q * 13 + i + 1, wk = first + k - 1, s = score(data, wk), isNow = wk === cur, on = wk >= shown.a && wk <= shown.b;
              return (
                <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`Week ${k}, ${s.done} of ${s.total} done`}
                  onPress={() => onSel({ a: wk, b: wk })} style={{ flex: 1, alignItems: 'center', paddingHorizontal: 1.5, paddingVertical: 3, borderRadius: 9, backgroundColor: on ? t.inkSoft : 'transparent' }}>
                  <View style={{ width: '100%', height: 44, borderRadius: 7, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: wk < cur ? t.inkSoft : t.track, borderWidth: isNow ? 1.5 : 0, borderColor: t.ink }}>
                    {wk <= cur && <View style={{ height: `${Math.round(s.f * 100)}%`, backgroundColor: t.ink }} />}
                  </View>
                  <T s={11} c={isNow || on ? t.text : t.text2} w={isNow ? '700' : '400'} style={{ marginTop: 3 }}>{k}</T>
                </Pressable>);
            })}
          </View>
        </View>
      ))}
    </View>
  );
}
