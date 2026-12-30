import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/lib/store';
import { Backdrop, T } from './ui';

export function Screen({ children, bottom = 110 }: { children: ReactNode; bottom?: number }) {
  const i = useSafeAreaInsets(), { saveError } = useStore();
  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: i.top + 12, paddingBottom: i.bottom + bottom, paddingHorizontal: 16, gap: 14, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
          {saveError && <T s={14} style={{ textAlign: 'center' }}>Your last change could not be saved on this phone.</T>}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
