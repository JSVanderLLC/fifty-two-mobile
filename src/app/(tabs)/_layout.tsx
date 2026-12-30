import { BlurView } from 'expo-blur';
import { router, Tabs } from 'expo-router';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { T } from '@/components/ui';
import { useTheme } from '@/theme';

const ICONS: Record<string, string> = {
  cycle: 'M5 20V10M10 20V4M15 20v-8M20 20V8',
  index: 'M7 5v14M12 5v14M17 5v14',
  today: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 3v2M12 19v2M3 12h2M19 12h2',
  journal: 'M7 4h10v16l-5-3.5L7 20z',
};
const TITLES: Record<string, string> = { cycle: 'Cycle', index: 'Week', today: 'Today', journal: 'Journal' };

function Bar({ state, navigation }: { state: { index: number; routes: { key: string; name: string }[] }; navigation: { navigate: (name: string) => void } }) {
  const t = useTheme(), i = useSafeAreaInsets();
  const tab = (r: { key: string; name: string }, idx: number) => {
    const on = state.index === idx, c = on ? t.text : t.text2;
    return (
      <Pressable key={r.key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => navigation.navigate(r.name)}
        style={{ flex: 1, height: 54, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 3, backgroundColor: on ? t.fill : 'transparent' }}>
        <Svg width={20} height={20} viewBox="0 0 24 24"><Path d={ICONS[r.name]} stroke={c} strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
        <T s={12} w={on ? '600' : '500'} c={c}>{TITLES[r.name]}</T>
      </Pressable>
    );
  };
  const rs = state.routes;
  return (
    <View style={{ position: 'absolute', left: 10, right: 10, bottom: Math.max(i.bottom, 10), borderRadius: 28, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth * 2, borderColor: t.border }}>
      <BlurView intensity={Platform.OS === 'web' ? 0 : 50} tint={t.dark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 6, gap: 2, backgroundColor: Platform.OS === 'web' ? t.glassSolid : t.glass }}>
        {rs.slice(0, 2).map((r, k) => tab(r, k))}
        <Pressable accessibilityRole="button" accessibilityLabel="Write a journal note" onPress={() => router.push('/write')}
          style={({ pressed }) => ({ width: 54, height: 54, borderRadius: 27, backgroundColor: t.ink, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.75 : 1 })}>
          <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M12 5v14M5 12h14" stroke={t.onInk} strokeWidth={2} strokeLinecap="round" /></Svg>
        </Pressable>
        {rs.slice(2).map((r, k) => tab(r, k + 2))}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs initialRouteName="index" tabBar={p => <Bar state={p.state} navigation={p.navigation} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: t.page } }}>
      <Tabs.Screen name="cycle" />
      <Tabs.Screen name="index" />
      <Tabs.Screen name="today" />
      <Tabs.Screen name="journal" />
    </Tabs>
  );
}
