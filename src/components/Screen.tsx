import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PageScroll } from '@/lib/drag';
import { useStore } from '@/lib/store';
import { useTheme } from '@/theme';
import { Backdrop, T } from './ui';

/** `sheet`: shown as an iOS modal card, which already starts below the status bar. */
export function Screen({ children, bottom = 110, sheet = false, floating }: { children: ReactNode; bottom?: number; sheet?: boolean; /** Stays above the tab bar while the page scrolls. */ floating?: ReactNode }) {
  const i = useSafeAreaInsets(), t = useTheme(), { saveError } = useStore(), card = sheet && Platform.OS === 'ios';
  const scroll = useMemo(() => Gesture.Native(), []);
  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={card ? i.top : 0}>
        <GestureDetector gesture={scroll}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: card ? 24 : i.top + 12, paddingBottom: i.bottom + bottom, paddingHorizontal: 16, gap: 14, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
          {saveError && <T s={14} style={{ textAlign: 'center' }}>Your last change could not be saved on this phone.</T>}
          <PageScroll.Provider value={scroll}>{children}</PageScroll.Provider>
        </ScrollView>
        </GestureDetector>
      </KeyboardAvoidingView>
      {/* Keeps the clock readable when panels scroll under it. */}
      {!card && i.top > 0 && Platform.OS !== 'web' && (
        <LinearGradient pointerEvents="none" colors={[t.page, t.page + 'E6', t.page + '00']} locations={[0, 0.6, 1]}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: i.top + 10 }} />)}
      {floating && <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: Math.max(i.bottom, 10) + 78, alignItems: 'center' }}>{floating}</View>}
    </View>
  );
}
