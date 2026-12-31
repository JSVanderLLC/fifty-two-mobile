import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Field } from '@/components/rows';
import { Screen } from '@/components/Screen';
import { Btn, Glass, T } from '@/components/ui';
import { dayOf, long } from '@/lib/dates';
import { uid, useStore } from '@/lib/store';
import { serif, useTheme } from '@/theme';

export default function Write() {
  const t = useTheme(), { id } = useLocalSearchParams<{ id?: string }>(), { data, change } = useStore();
  const old = data.entries.find(e => e.id === id), [text, setText] = useState(old?.text ?? '');
  const save = () => {
    const v = text.trim(); if (!v) return;
    change(d => old ? { ...d, entries: d.entries.map(e => e.id === old.id ? { ...e, text: v } : e) }
      : { ...d, entries: [...d.entries, { id: uid(), at: Date.now(), day: dayOf(new Date()), text: v }] });
    router.back();
  };
  return (
    <Screen sheet bottom={24}>
      <Glass>
        <T s={28} style={{ fontFamily: serif }}>{old ? 'Edit note' : 'New note'}</T>
        <T c={t.text2} style={{ marginBottom: 14 }}>{long(old?.day ?? dayOf(new Date()))}</T>
        <View style={{ flexDirection: 'row' }}><Field multiline autoFocus label="Journal note" placeholder="What happened, or what is on your mind?" value={text} onChangeText={setText} /></View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
          {old ? <Btn kind="quiet" title="Delete" onPress={() => { change(d => ({ ...d, entries: d.entries.filter(e => e.id !== old.id) })); router.back(); }} /> : <Btn kind="quiet" title="Cancel" onPress={() => router.back()} />}
          <Btn title="Save" disabled={!text.trim()} onPress={save} />
        </View>
      </Glass>
    </Screen>
  );
}
