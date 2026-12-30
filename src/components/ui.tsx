import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { radius, useTheme } from '@/theme';

/** The quiet backdrop behind every screen. */
export function Backdrop() {
  const t = useTheme(), { width: w, height: h } = useWindowDimensions();
  const spots = [[0.12, 0.08], [0.92, 0.3], [0.3, 1]];
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: t.page }]} pointerEvents="none">
      <Svg width={w} height={h}>
        <Defs>{spots.map((_, i) => (
          <RadialGradient key={i} id={'g' + i} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={t.art[i]} stopOpacity="1" /><Stop offset="1" stopColor={t.art[i]} stopOpacity="0" />
          </RadialGradient>))}
        </Defs>
        {spots.map(([x, y], i) => <Rect key={i} x={x * w - w * 0.75} y={y * h - h * 0.4} width={w * 1.5} height={h * 0.8} fill={`url(#g${i})`} />)}
      </Svg>
    </View>
  );
}

export function Glass({ children, style, pad = 22 }: { children: ReactNode; style?: StyleProp<ViewStyle>; pad?: number }) {
  const t = useTheme();
  return (
    <View style={[{ borderRadius: radius.panel, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth * 2, borderColor: t.border }, style]}>
      <BlurView intensity={Platform.OS === 'web' ? 0 : 40} tint={t.dark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
      <View style={{ backgroundColor: t.glass, padding: pad }}>{children}</View>
    </View>
  );
}

export function T({ children, style, s = 16, w = '400', c, numberOfLines }: { children: ReactNode; style?: StyleProp<TextStyle>; s?: number; w?: TextStyle['fontWeight']; c?: string; numberOfLines?: number }) {
  const t = useTheme();
  return <Text numberOfLines={numberOfLines} style={[{ color: c ?? t.text, fontSize: s, fontWeight: w, lineHeight: Math.round(s * (s > 30 ? 1.08 : 1.4)) }, style]}>{children}</Text>;
}

export function Tick({ on, onPress, label, disabled, square }: { on: boolean; onPress: () => void; label: string; disabled?: boolean; square?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on, disabled }} accessibilityLabel={label} disabled={disabled} hitSlop={6}
      onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={{ width: 34, height: 44, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 28, height: 28, borderRadius: square ? 9 : 14, borderWidth: 1.5, borderColor: on ? t.ink : t.text3, borderStyle: disabled ? 'dashed' : 'solid', opacity: disabled ? 0.45 : 1, backgroundColor: on ? t.ink : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
        {on && <Svg width={14} height={14} viewBox="0 0 24 24"><Path d="M5 12.5l4.5 4.5L19 7.5" stroke={t.onInk} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>}
      </View>
    </Pressable>
  );
}

export function Ring({ f, size, children, label }: { f: number; size: number; children?: ReactNode; label: string }) {
  const t = useTheme(), sw = size > 60 ? 2.5 : 3, r = (size - sw) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, f));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={[StyleSheet.absoluteFill, { transform: [{ rotate: '-90deg' }] }]}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.track} strokeWidth={sw} fill="none" />
        {v > 0 && <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.ink} strokeWidth={sw} fill="none" strokeLinecap="round" strokeDasharray={`${c * v} ${c}`} />}
      </Svg>
      {children}
    </View>
  );
}

export function Btn({ title, onPress, kind = 'ink', disabled }: { title: string; onPress: () => void; kind?: 'ink' | 'quiet'; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => ({ minHeight: 44, paddingHorizontal: kind === 'ink' ? 20 : 10, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', backgroundColor: kind === 'ink' ? t.ink : 'transparent', opacity: disabled ? 0.4 : pressed ? 0.7 : 1 })}>
      <T w="600" c={kind === 'ink' ? t.onInk : t.text}>{title}</T>
    </Pressable>
  );
}

export const Hair = () => { const t = useTheme(); return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: t.text3, opacity: 0.35 }} />; };
