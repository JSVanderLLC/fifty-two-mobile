import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSideDrag } from '@/lib/drag';
import { useTheme } from '@/theme';

const GAP = 4;
/** The 52 bars. Run a finger across them to move through the cycle. */
export function WeekStrip({ n, nowN, onPick }: { n: number; nowN: number | null; onPick: (n: number) => void }) {
  const t = useTheme(), [w, setW] = useState(0), [held, setHeld] = useState(false);
  const live = useRef({ w, n, onPick }); live.current = { w, n, onPick };
  const at = (x: number) => {
    // Bars sit in four groups of 13 with a gap between them.
    const bar = Math.max(1, live.current.w - 3 * GAP) / 52, group = 13 * bar + GAP, q = Math.max(0, Math.min(3, Math.floor(x / group)));
    const k = q * 13 + Math.max(0, Math.min(12, Math.floor((x - q * group) / bar))) + 1;
    if (k !== live.current.n) { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); live.current.n = k; live.current.onPick(k); }
  };
  const drag = useSideDrag({ onStart: () => setHeld(true), onMove: p => at(p.x), onEnd: () => setHeld(false), onTap: p => at(p.x) });
  return (
    <GestureDetector gesture={drag}>
    <View accessible accessibilityRole="adjustable" accessibilityLabel="Week" accessibilityValue={{ text: `Week ${n} of 52` }} accessibilityHint="Swipe up or down to change week"
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={e => onPick(Math.max(1, Math.min(52, n + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
      onLayout={e => setW(e.nativeEvent.layout.width)} style={{ height: 56, justifyContent: 'center', marginTop: 8 }}>
      <View pointerEvents="none" style={{ flexDirection: 'row', alignItems: 'center', height: 44 }}>
        {Array.from({ length: 52 }, (_, i) => {
          const k = i + 1, on = k === n, near = held ? Math.max(0, 3 - Math.abs(k - n)) : 0;
          return (
            <View key={i} style={{ flex: 1, alignItems: 'center', marginLeft: i && i % 13 === 0 ? GAP : 0 }}>
              <View style={{ width: '70%', minWidth: 2, borderRadius: 2, height: on ? 40 : 22 + near * 5, backgroundColor: on ? t.ink : nowN != null && k < nowN ? t.inkSoft : t.track }} />
              {nowN === k && !on && <View style={{ position: 'absolute', bottom: -6, width: 4, height: 4, borderRadius: 2, backgroundColor: t.ink }} />}
            </View>);
        })}
      </View>
    </View>
    </GestureDetector>
  );
}
