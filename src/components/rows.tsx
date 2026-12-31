import { useState } from 'react';
import { Pressable, TextInput, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { type Habit, type Task, uid, useStore } from '@/lib/store';
import { radius, useTheme } from '@/theme';
import { Btn, Hair, T, Tick } from './ui';

export function Field(p: { value: string; onChangeText: (s: string) => void; placeholder: string; onSubmit?: (s: string) => void; multiline?: boolean; autoFocus?: boolean; label: string }) {
  const t = useTheme(), { height } = useWindowDimensions();
  return <TextInput accessibilityLabel={p.label} value={p.value} onChangeText={p.onChangeText} placeholder={p.placeholder} placeholderTextColor={t.text3} onSubmitEditing={e => p.onSubmit?.(e.nativeEvent.text)}
    multiline={p.multiline} autoFocus={p.autoFocus} returnKeyType={p.multiline ? 'default' : 'done'} maxLength={p.multiline ? 4000 : 200}
    style={{ flex: 1, minWidth: 0, minHeight: p.multiline ? 160 : 46,
      // A long note scrolls inside its box, so the cursor and the buttons below stay above the keyboard.
      maxHeight: p.multiline ? Math.max(160, Math.round(height * 0.3)) : undefined, borderRadius: radius.control, backgroundColor: t.fill, color: t.text, fontSize: 16, paddingHorizontal: 14, paddingVertical: 12, textAlignVertical: 'top' }} />;
}

export function AddTask({ week, day, placeholder }: { week: number; day: number | null; placeholder: string }) {
  const { change } = useStore(), [v, setV] = useState('');
  // Return passes the field's own text: `v` can be a few letters behind when typing fast.
  const add = (s: string) => { const title = s.trim(); if (!title) return; change(d => ({ ...d, tasks: [...d.tasks, { id: uid(), title, week, day, done: false }] })); setV(''); };
  return <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}><Field label={placeholder} value={v} onChangeText={setV} placeholder={placeholder} onSubmit={add} /><Btn title="Add" onPress={() => add(v)} /></View>;
}

export function TaskRow({ task }: { task: Task }) {
  const { change } = useStore(), t = useTheme();
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54 }}>
        <Tick square on={task.done} label={task.title} onPress={() => change(d => ({ ...d, tasks: d.tasks.map(x => x.id === task.id ? { ...x, done: !x.done } : x) }))} />
        <T style={{ flex: 1, textDecorationLine: task.done ? 'line-through' : 'none' }} c={task.done ? t.text2 : t.text}>{task.title}</T>
        <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${task.title}`} hitSlop={8} onPress={() => change(d => ({ ...d, tasks: d.tasks.filter(x => x.id !== task.id) }))} style={{ width: 36, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <T c={t.text3} s={20}>×</T>
        </Pressable>
      </View>
      <Hair />
    </View>
  );
}

export const perText = (h: Habit) => h.per >= 7 ? 'Every day' : `${h.per}× weekly`;
export function HabitTitle({ habit, sub }: { habit: Habit; sub?: string }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${habit.title}`} onPress={() => router.push({ pathname: '/habit', params: { id: habit.id } })} style={{ flex: 1, paddingVertical: 8 }}>
      <T w="600">{habit.title}</T>
      <T s={14} c={t.text2}>{sub ?? (habit.min ? `Minimum: ${habit.min}` : perText(habit))}</T>
    </Pressable>
  );
}
