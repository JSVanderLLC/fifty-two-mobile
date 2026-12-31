import { View } from 'react-native';
import { AddTask, HabitTitle, perText, TaskRow } from '@/components/rows';
import { Screen } from '@/components/Screen';
import { MoodCard } from '@/components/mood';
import { Glass, Hair, Ring, T, Tick } from '@/components/ui';
import { long, monday, pos, weekOf } from '@/lib/dates';
import { useToday } from '@/lib/now';
import { checksOf, live, toggle, useStore } from '@/lib/store';
import { serif, useTheme } from '@/theme';

export default function Today() {
  const t = useTheme(), { data, change } = useStore(), today = useToday(), week = weekOf(today), d = today - monday(week), p = pos(week, data.start);
  const habits = data.habits.filter(h => live(h, week));
  const done = habits.filter(h => checksOf(data, week, h.id).includes(d)).length;
  const tasks = data.tasks.filter(x => x.week === week && (x.day === d || x.day == null));
  const notes = data.entries.filter(e => e.day === today);
  return (
    <Screen>
      <Glass>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ flex: 1 }}>
            <T c={t.text2}>{data.name.trim() ? `${data.name.trim()}, week ${p.n} of 52, day ${d + 1}` : `Week ${p.n} of 52, day ${d + 1}`}</T>
            <T s={34} w="300" style={{ letterSpacing: -1, marginTop: 2 }}>{long(today)}</T>
          </View>
          {habits.length > 0 && (
            <Ring f={done / habits.length} size={84} label={`${done} of ${habits.length} habits today`}>
              <T s={22}>{done}/{habits.length}</T><T s={12} c={t.text2}>today</T>
            </Ring>)}
        </View>
      </Glass>
      <Glass><MoodCard day={today} /></Glass>
      <Glass>
        <T s={20} w="500">Show up</T>
        {habits.length === 0 && <T c={t.text2} style={{ marginTop: 10 }}>No habits yet. Add one from the Week tab.</T>}
        {habits.map((h, i) => {
          const c = checksOf(data, week, h.id), on = c.includes(d), met = c.length >= h.per && !on;
          return (
            <View key={h.id}>
              {i > 0 && <Hair />}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Tick on={on} label={h.title} onPress={() => change(toggle(week, h.id, d))} />
                <HabitTitle habit={h} sub={met ? 'Done for this week. More is a bonus.' : h.min ? `Minimum: ${h.min}` : perText(h)} />
                <T s={14} c={t.text2} w={c.length >= h.per ? '700' : '400'}>{c.length}/{h.per}</T>
              </View>
            </View>);
        })}
      </Glass>
      <Glass>
        <T s={20} w="500">Commitments</T>
        <View style={{ marginTop: 6 }}>{tasks.map(x => <TaskRow key={x.id} task={x} />)}</View>
        {tasks.length === 0 && <T c={t.text2}>Nothing set for today.</T>}
        <AddTask week={week} day={d} placeholder="Add something for today" />
      </Glass>
      <Glass>
        <T s={22} style={{ fontFamily: serif }}>Today’s notes</T>
        {notes.length === 0 && <T c={t.text2} s={17} style={{ fontFamily: serif, marginTop: 8 }}>Nothing written yet today. The plus button opens a note.</T>}
        {notes.map(e => <T key={e.id} s={18} style={{ fontFamily: serif, marginTop: 12 }}>{e.text}</T>)}
      </Glass>
    </Screen>
  );
}
