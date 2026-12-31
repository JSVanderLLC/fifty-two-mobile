import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { AddTask, Field, HabitTitle, TaskRow } from '@/components/rows';
import { Screen } from '@/components/Screen';
import { moodColor } from '@/components/mood';
import { Btn, Glass, Hair, T, Tick } from '@/components/ui';
import { WeekStrip } from '@/components/WeekStrip';
import { at, DAYS, long, monday, pos, short, shortY, toDate, weekOf } from '@/lib/dates';
import { useToday } from '@/lib/now';
import { checksOf, live, score, toggle, useStore } from '@/lib/store';
import { useTheme } from '@/theme';

export default function Week() {
  const t = useTheme(), { data, change, viewWeek: wk, setViewWeek: setWk } = useStore(), today = useToday(), cur = weekOf(today);
  const [sel, setSel] = useState<number | null>(null);
  const week = wk ?? cur, m = monday(week), p = pos(week, data.start), now = week === cur;
  const day = sel ?? (now ? today - m : 0);
  const habits = data.habits.filter(h => live(h, week));
  const tasks = data.tasks.filter(x => x.week === week && x.day === day);
  const open = data.tasks.filter(x => x.week === week && x.day == null);
  const here = pos(cur, data.start), initial = (data.name.trim()[0] ?? '').toUpperCase();
  const weekday = toDate(m + day).toLocaleDateString(undefined, { weekday: 'long' });
  return (
    <Screen>
      <Glass>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T s={54} w="300" style={{ flex: 1, letterSpacing: -2 }}>Week {p.n}</T>
          <Pressable accessibilityRole="button" accessibilityLabel="You and your settings" onPress={() => router.push('/you')} hitSlop={6}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.fill, alignItems: 'center', justifyContent: 'center' }}>
            {initial ? <T w="600">{initial}</T> : <Svg width={22} height={22} viewBox="0 0 22 22" fill="none" stroke={t.text2} strokeWidth={1.6} strokeLinecap="round"><Circle cx={11} cy={7.5} r={3.7} /><Path d="M3.8 19a7.2 7.2 0 0 1 14.4 0" /></Svg>}
          </Pressable>
        </View>
        <T c={t.text2}>{short(m)} to {shortY(m + 6)}{now ? `. Day ${today - m + 1} of 7.` : ''}</T>
        <WeekStrip n={p.n} nowN={p.cycle === here.cycle ? here.n : null} onPick={k => { setWk(at(data.start, p.cycle, k)); setSel(null); }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44 }}>
          <T s={14} c={t.text2} style={{ flex: 1 }}>{now ? 'Run a finger across the bars to move through the weeks.' : week < cur ? `${cur - week} ${cur - week === 1 ? 'week' : 'weeks'} ago` : `In ${week - cur} ${week - cur === 1 ? 'week' : 'weeks'}`}</T>
          {!now && <Btn kind="quiet" title="This week" onPress={() => { setWk(null); setSel(null); }} />}
        </View>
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
                <View style={{ width: 6, height: 6, borderRadius: 3, marginTop: 2, backgroundColor: data.moods[m + i] ? moodColor(data.moods[m + i].c) : 'transparent' }} />
              </Pressable>);
          })}
          <View style={{ width: 38 }} />
        </View>
        {habits.length === 0 && <T c={t.text2} style={{ marginTop: 12 }}>{data.habits.length ? 'No habits run in this week.' : 'No habits yet. Add one and set the smallest version that still counts.'}</T>}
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
        <T s={13} w="600" c={t.text2} style={{ letterSpacing: 0.6 }}>TO DO ON</T>
        <T s={20} w="500">{long(m + day)}</T>
        {tasks.length === 0 && <T s={14} c={t.text2} style={{ marginTop: 6 }}>Nothing on this day yet. Tap a day above to plan another one.</T>}
        <View style={{ marginTop: 6 }}>{tasks.map(x => <TaskRow key={x.id} task={x} />)}</View>
        <AddTask week={week} day={day} placeholder={`Add a task for ${weekday}`} />
      </Glass>

      <Glass>
        <T s={20} w="500">{now ? 'This week' : `Week ${p.n}`}</T>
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
