import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AddTask, Field, HabitTitle, TaskRow } from '@/components/rows';
import { Screen } from '@/components/Screen';
import { Btn, Glass, Hair, T, Tick } from '@/components/ui';
import { DAYS, long, monday, pos, short, shortY, toDate, weekOf } from '@/lib/dates';
import { useToday } from '@/lib/now';
import { checksOf, live, score, toggle, useStore } from '@/lib/store';
import { useTheme } from '@/theme';

export default function Week() {
  const t = useTheme(), { data, change } = useStore(), today = useToday(), cur = weekOf(today);
  const [wk, setWk] = useState<number | null>(null), [sel, setSel] = useState<number | null>(null);
  const week = wk ?? cur, m = monday(week), p = pos(week, data.start), now = week === cur;
  const day = sel ?? (now ? today - m : 0);
  const habits = data.habits.filter(h => live(h, week));
  const tasks = data.tasks.filter(x => x.week === week && x.day === day);
  const open = data.tasks.filter(x => x.week === week && x.day == null);
  const go = (d: number) => { setWk(week + d); setSel(null); };
  const Arrow = ({ d }: { d: number }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={d < 0 ? 'Previous week' : 'Next week'} onPress={() => go(d)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
      <T s={26} w="300">{d < 0 ? '‹' : '›'}</T>
    </Pressable>);
  return (
    <Screen>
      <Glass>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T s={54} w="300" style={{ flex: 1, letterSpacing: -2 }}>Week {p.n}</T>
          <Arrow d={-1} /><Arrow d={1} />
        </View>
        <T c={t.text2}>{short(m)} to {shortY(m + 6)}{now ? `. Day ${today - m + 1} of 7.` : ''}</T>
        <View accessible accessibilityRole="image" accessibilityLabel={`Week ${p.n} of 52`} style={{ flexDirection: 'row', gap: 2, marginTop: 18, height: 26 }}>
          {Array.from({ length: 52 }, (_, i) => (
            <View key={i} style={{ flex: 1, borderRadius: 2, marginLeft: i && i % 13 === 0 ? 4 : 0, backgroundColor: i + 1 === p.n ? t.ink : i + 1 < p.n ? t.inkSoft : t.track }} />))}
        </View>
        {!now && <View style={{ alignItems: 'flex-start', marginTop: 8 }}><Btn kind="quiet" title="Back to this week" onPress={() => { setWk(null); setSel(null); }} /></View>}
      </Glass>

      <Glass>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T s={20} w="500" style={{ flex: 1 }}>Habits</T>
          <Btn kind="quiet" title="Add" onPress={() => router.push('/habit')} />
        </View>
        <View style={{ flexDirection: 'row', marginTop: 6 }}>
          {DAYS.map((n, i) => {
            const on = i === day, isToday = now && i === today - m;
            return (
              <Pressable key={n} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={long(m + i)} onPress={() => setSel(i)}
                style={{ flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 12, backgroundColor: on ? t.fill : 'transparent' }}>
                <T s={13} c={t.text2}>{n}</T>
                <T w={isToday ? '700' : '500'}>{toDate(m + i).getDate()}</T>
              </Pressable>);
          })}
          <View style={{ width: 38 }} />
        </View>
        {habits.length === 0 && <T c={t.text2} style={{ marginTop: 12 }}>No habits yet. Add one and set the smallest version that still counts.</T>}
        {habits.map(h => {
          const c = checksOf(data, week, h.id);
          return (
            <View key={h.id}>
              <Hair />
              <HabitTitle habit={h} />
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                {DAYS.map((n, i) => (
                  <View key={n} style={{ flex: 1, alignItems: 'center' }}>
                    <Tick on={c.includes(i)} disabled={m + i > today} label={`${h.title}, ${long(m + i)}`} onPress={() => change(toggle(week, h.id, i))} />
                  </View>))}
                <T s={14} w={c.length >= h.per ? '700' : '400'} c={c.length >= h.per ? t.text : t.text2} style={{ width: 38, textAlign: 'right' }}>{c.length}/{h.per}</T>
              </View>
            </View>);
        })}
      </Glass>

      <Glass>
        <T s={20} w="500">{long(m + day)}</T>
        <View style={{ marginTop: 6 }}>{tasks.map(x => <TaskRow key={x.id} task={x} />)}</View>
        <AddTask week={week} day={day} placeholder="Add something for this day" />
      </Glass>

      <Glass>
        <T s={20} w="500">This week</T>
        <T w="600" s={14} style={{ marginTop: 12, marginBottom: 6 }}>Intention</T>
        <View style={{ flexDirection: 'row' }}>
          <Field label="Intention for this week" placeholder="One line for what this week is for" value={data.focus[week] ?? ''} onChangeText={s => change(d => ({ ...d, focus: { ...d.focus, [week]: s } }))} />
        </View>
        <View style={{ marginTop: 6 }}>{open.map(x => <TaskRow key={x.id} task={x} />)}</View>
        <AddTask week={week} day={null} placeholder="Add an objective" />
        {score(data, week).total > 0 && <T s={14} c={t.text2} style={{ marginTop: 12 }}>{score(data, week).done} of {score(data, week).total} habit check-ins done this week.</T>}
      </Glass>
    </Screen>
  );
}
