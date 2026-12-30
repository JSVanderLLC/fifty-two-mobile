import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Field } from '@/components/rows';
import { Screen } from '@/components/Screen';
import { Btn, Glass, Hair, T } from '@/components/ui';
import { long, pos, weekOf } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { serif, useTheme } from '@/theme';

export default function Journal() {
  const t = useTheme(), { data } = useStore(), [q, setQ] = useState('');
  const find = q.trim().toLowerCase();
  const list = data.entries.filter(e => !find || e.text.toLowerCase().includes(find)).sort((a, b) => b.at - a.at);
  let last = -1;
  return (
    <Screen>
      <Glass>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T s={40} style={{ flex: 1, fontFamily: serif, letterSpacing: -0.5 }}>Journal</T>
          <Btn title="Write" onPress={() => router.push('/write')} />
        </View>
        {data.entries.length > 0 && <View style={{ flexDirection: 'row', marginTop: 14 }}><Field label="Search your journal" placeholder="Search your journal" value={q} onChangeText={setQ} /></View>}
        {list.length === 0 && <T c={t.text2} s={18} style={{ fontFamily: serif, marginTop: 16 }}>{find ? 'Nothing matches that.' : 'Nothing written yet. A line a day is plenty.'}</T>}
        {list.map(e => {
          const p = pos(weekOf(e.day), data.start), head = weekOf(e.day) !== last; last = weekOf(e.day);
          return (
            <Pressable key={e.id} accessibilityRole="button" accessibilityLabel={`Edit note from ${long(e.day)}`} onPress={() => router.push({ pathname: '/write', params: { id: e.id } })}>
              {head && <T s={14} w="600" style={{ marginTop: 22 }}>Week {p.n}</T>}
              <T s={14} c={t.text2} style={{ marginTop: 12 }}>{long(e.day)}, {new Date(e.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</T>
              <T s={18} style={{ fontFamily: serif, marginTop: 4, marginBottom: 14 }}>{e.text}</T>
              <Hair />
            </Pressable>);
        })}
      </Glass>
    </Screen>
  );
}
