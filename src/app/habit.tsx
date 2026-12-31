import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Field } from '@/components/rows';
import { Screen } from '@/components/Screen';
import { Btn, Glass, T } from '@/components/ui';
import { dayOf, pos, weekOf } from '@/lib/dates';
import { uid, useStore } from '@/lib/store';
import { radius, useTheme } from '@/theme';

export default function HabitSheet() {
  const t = useTheme(), { id, from, until } = useLocalSearchParams<{ id?: string; from?: string; until?: string }>(), { data, change } = useStore();
  const old = data.habits.find(h => h.id === id);
  const [title, setTitle] = useState(old?.title ?? ''), [min, setMin] = useState(old?.min ?? ''), [per, setPer] = useState(old?.per ?? 3);
  const week = weekOf(dayOf(new Date()));
  // Opened from a stretch of weeks picked on the Cycle tab.
  const a = from ? Number(from) : null, b = until ? Number(until) : null, ranged = !old && a != null && b != null && Number.isFinite(a) && Number.isFinite(b);
  const save = () => {
    const v = title.trim(); if (!v) return;
    change(d => old ? { ...d, habits: d.habits.map(h => h.id === old.id ? { ...h, title: v, min: min.trim(), per } : h) }
      : { ...d, habits: [...d.habits, ranged ? { id: uid(), title: v, min: min.trim(), per, from: a!, ended: b! + 1 } : { id: uid(), title: v, min: min.trim(), per, from: week }] });
    router.back();
  };
  const Step = ({ d, label }: { d: number; label: string }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => setPer(Math.max(1, Math.min(7, per + d)))} style={{ width: 52, height: 46, alignItems: 'center', justifyContent: 'center' }}>
      <T s={22}>{d < 0 ? '−' : '+'}</T>
    </Pressable>);
  return (
    <Screen sheet bottom={24}>
      <Glass>
        <T s={28} w="300">{old ? 'Edit habit' : 'New habit'}</T>
        {ranged && <T c={t.text2} style={{ marginTop: 4 }}>Runs from week {pos(a!, data.start).n} to week {pos(b!, data.start).n}, then stops on its own.</T>}
        <T w="600" s={14} style={{ marginTop: 16, marginBottom: 6 }}>What is it?</T>
        <View style={{ flexDirection: 'row' }}><Field autoFocus={!old} label="Habit name" placeholder="Move, read, build…" value={title} onChangeText={setTitle} /></View>
        <T w="600" s={14} style={{ marginTop: 16, marginBottom: 6 }}>The smallest version that still counts</T>
        <View style={{ flexDirection: 'row' }}><Field label="Minimum" placeholder="5 minute walk" value={min} onChangeText={setMin} /></View>
        <T w="600" s={14} style={{ marginTop: 16, marginBottom: 6 }}>How often</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: radius.control, backgroundColor: t.fill }}>
          <Step d={-1} label="Less often" />
          <T w="500" style={{ flex: 1, textAlign: 'center' }}>{per >= 7 ? 'Every day' : per === 1 ? 'Once a week' : `${per} times a week`}</T>
          <Step d={1} label="More often" />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 }}>
          {old ? <Btn kind="quiet" title="Stop this habit" onPress={() => { change(d => ({ ...d, habits: d.habits.map(h => h.id === old.id ? { ...h, ended: Math.min(h.ended ?? Infinity, week + 1) } : h) })); router.back(); }} /> : <Btn kind="quiet" title="Cancel" onPress={() => router.back()} />}
          <Btn title="Save" disabled={!title.trim()} onPress={save} />
        </View>
        {old && <T s={14} c={t.text2} style={{ marginTop: 12 }}>Stopping keeps its history and removes it from next week on.</T>}
      </Glass>
    </Screen>
  );
}
