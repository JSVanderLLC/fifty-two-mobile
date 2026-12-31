import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Field } from '@/components/rows';
import { Screen } from '@/components/Screen';
import { Btn, Glass, Hair, T } from '@/components/ui';
import { dayOf, monday, pos, shortY, weekOf } from '@/lib/dates';
import { useStore, type Look } from '@/lib/store';
import { PALETTES, useTheme } from '@/theme';

const LOOKS: [Look, string][] = [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']];
const count = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`;

export default function You() {
  const t = useTheme(), { data, change } = useStore(), cur = weekOf(dayOf(new Date())), p = pos(cur, data.start);
  const first = data.start + p.cycle * 52;
  const shift = (d: number) => change(x => ({ ...x, start: x.start + d }));
  const Step = ({ d, label }: { d: number; label: string }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => shift(d)} style={{ width: 52, height: 46, alignItems: 'center', justifyContent: 'center' }}>
      <T s={22}>{d < 0 ? '−' : '+'}</T>
    </Pressable>);
  return (
    <Screen bottom={24} sheet>
      <Glass>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T s={28} w="300" style={{ flex: 1 }}>You</T>
          <Btn kind="quiet" title="Done" onPress={() => router.back()} />
        </View>
        <T w="600" s={14} style={{ marginTop: 14, marginBottom: 6 }}>Your name</T>
        <View style={{ flexDirection: 'row' }}><Field label="Your name" placeholder="What should 52 call you?" value={data.name} onChangeText={s => change(d => ({ ...d, name: s }))} /></View>
        <T s={14} c={t.text2} style={{ marginTop: 10 }}>{count(data.habits.length, 'habit')}, {count(data.entries.length, 'journal note')}, {count(Object.keys(data.moods).length, 'check-in')}. Everything is kept on this phone only.</T>
      </Glass>
      <Glass>
        <T s={20} w="500">Colors</T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
          {Object.entries(PALETTES).map(([id, pal]) => {
            const tone = t.dark ? pal.dark : pal.light, on = data.palette === id;
            return (
              <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${pal.name} colors`} onPress={() => change(d => ({ ...d, palette: id }))} style={{ alignItems: 'center', gap: 6, width: 58 }}>
                <View style={{ padding: 3, borderRadius: 27, borderWidth: 2, borderColor: on ? t.ink : 'transparent' }}>
                  <View style={{ width: 44, height: 44, borderRadius: 22, overflow: 'hidden', backgroundColor: tone.page, borderWidth: 1, borderColor: t.track }}>
                    <View style={{ position: 'absolute', left: 0, top: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: tone.art[1] }} />
                    <View style={{ position: 'absolute', right: 6, bottom: 6, width: 18, height: 18, borderRadius: 9, backgroundColor: tone.ink }} />
                  </View>
                </View>
                <T s={13} w={on ? '600' : '400'} c={on ? t.text : t.text2}>{pal.name}</T>
              </Pressable>);
          })}
        </View>
        <T w="600" s={14} style={{ marginTop: 16, marginBottom: 6 }}>Light or dark</T>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', padding: 4, borderRadius: 14, backgroundColor: t.fill }}>
          {LOOKS.map(([id, name]) => {
            const on = data.look === id;
            return (
              <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={name} onPress={() => change(d => ({ ...d, look: id }))}
                style={{ flex: 1, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.ink : 'transparent' }}>
                <T s={15} w={on ? '600' : '400'} c={on ? t.onInk : t.text}>{name}</T>
              </Pressable>);
          })}
        </View>
        <T s={14} c={t.text2} style={{ marginTop: 10 }}>Auto follows your iPhone.</T>
      </Glass>
      <Glass>
        <T s={20} w="500">Your cycle</T>
        <T c={t.text2} style={{ marginTop: 4 }}>This cycle’s week 1 began on {shortY(monday(first))}. Today is in week {p.n}.</T>
        <T w="600" s={14} style={{ marginTop: 14, marginBottom: 6 }}>Move week 1</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: 14, backgroundColor: t.fill }}>
          <Step d={-1} label="Start one week earlier" />
          <T w="500" style={{ flex: 1, textAlign: 'center' }}>{shortY(monday(first))}</T>
          <Step d={1} label="Start one week later" />
        </View>
        <View style={{ alignItems: 'flex-start', marginTop: 6 }}><Btn kind="quiet" title="Make this week week 1" onPress={() => change(x => ({ ...x, start: cur }))} /></View>
        <Hair />
        <T s={14} c={t.text2} style={{ marginTop: 10 }}>A cycle is 52 weeks, and the next one begins the day after. Moving week 1 only renumbers weeks. Nothing you ticked or wrote moves.</T>
      </Glass>
    </Screen>
  );
}
