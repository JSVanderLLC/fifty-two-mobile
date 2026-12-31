import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { PanResponder, Platform, View } from 'react-native';
import { useTheme } from '@/theme';

/** The 52 bars. Run a finger across them to move through the cycle. */
export function WeekStrip({ n, nowN, onPick }: { n: number; nowN: number | null; onPick: (n: number) => void }) {
  const t = useTheme(), [w, setW] = useState(0), [held, setHeld] = useState(false);
  const live = useRef({ w, n, onPick }); live.current = { w, n, onPick };
  const at = (x: number) => {
    const k = Math.max(1, Math.min(52, Math.floor((x / (live.current.w || 1)) * 52) + 1));
    if (k !== live.current.n) { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); live.current.n = k; live.current.onPick(k); }
  };
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: e => { setHeld(true); at(e.nativeEvent.locationX); },
    onPanResponderMove: e => at(e.nativeEvent.locationX),
    onPanResponderRelease: () => setHeld(false),
    onPanResponderTerminate: () => setHeld(false),
  })).current;
  return (
    <View accessible accessibilityRole="adjustable" accessibilityLabel="Week" accessibilityValue={{ min: 1, max: 52, now: n }} accessibilityHint="Swipe up or down to change week"
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={e => onPick(Math.max(1, Math.min(52, n + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
      onLayout={e => setW(e.nativeEvent.layout.width)} {...pan.panHandlers} style={{ height: 56, justifyContent: 'center', marginTop: 8 }}>
      <View pointerEvents="none" style={{ flexDirection: 'row', alignItems: 'center', height: 44 }}>
        {Array.from({ length: 52 }, (_, i) => {
          const k = i + 1, on = k === n, near = held ? Math.max(0, 3 - Math.abs(k - n)) : 0;
          return (
            <View key={i} style={{ flex: 1, alignItems: 'center', marginLeft: i && i % 13 === 0 ? 4 : 0 }}>
              <View style={{ width: '70%', minWidth: 2, borderRadius: 2, height: on ? 40 : 22 + near * 5, backgroundColor: on ? t.ink : nowN != null && k < nowN ? t.inkSoft : t.track }} />
              {nowN === k && !on && <View style={{ position: 'absolute', bottom: -6, width: 4, height: 4, borderRadius: 2, backgroundColor: t.ink }} />}
            </View>);
        })}
      </View>
    </View>
  );
}
