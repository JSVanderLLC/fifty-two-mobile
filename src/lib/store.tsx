import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DEFAULT_START } from './dates';
import type { Mood } from './wave';

export type Habit = { id: string; title: string; per: number; min: string; from: number; ended?: number };
export type Task = { id: string; title: string; week: number; day: number | null; done: boolean };
export type Entry = { id: string; at: number; day: number; text: string };
export type Look = 'auto' | 'light' | 'dark';
export type Data = {
  v: 1;
  start: number;
  habits: Habit[];
  /** checks[week][habitId] = day indexes (0 = Monday) the habit was done */
  checks: Record<string, Record<string, number[]>>;
  tasks: Task[];
  entries: Entry[];
  focus: Record<string, string>;
  /** Who is using it. Kept on this phone only. */
  name: string;
  palette: string;
  /** Light or dark, or follow the phone. */
  look: Look;
  /** moods[day] = that day's check-in: a colour, a movement, and up to two feelings underneath */
  moods: Record<string, Mood>;
};
const EMPTY: Data = { v: 1, start: DEFAULT_START, habits: [], checks: {}, tasks: [], entries: [], focus: {}, name: '', palette: 'stone', look: 'auto', moods: {} };
const KEY = 'fifty-two/v1';
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

type Ctx = { data: Data; ready: boolean; saveError: boolean; change: (fn: (d: Data) => Data) => void;
  /** The week the Week tab is showing; null means the current week. Not saved. */
  viewWeek: number | null; setViewWeek: (w: number | null) => void };
const C = createContext<Ctx>({ data: EMPTY, ready: false, saveError: false, change: () => {}, viewWeek: null, setViewWeek: () => {} });
export const useStore = () => useContext(C);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const loaded = useRef(false);
  const [viewWeek, setViewWeek] = useState<number | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(s => { if (s) setData({ ...EMPTY, ...JSON.parse(s) }); loaded.current = true; })
      // If the saved data cannot be read, do not start saving over it.
      .catch(() => setSaveError(true))
      .finally(() => setReady(true));
  }, []);
  const change = useCallback((fn: (d: Data) => Data) => {
    setData(d => {
      const next = fn(d);
      if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(next)).then(() => setSaveError(false), () => setSaveError(true));
      return next;
    });
  }, []);
  const value = useMemo(() => ({ data, ready, saveError, change, viewWeek, setViewWeek }), [data, ready, saveError, change, viewWeek]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

// Reading helpers
export const live = (h: Habit, week: number) => h.from <= week && (h.ended == null || week < h.ended);
export const checksOf = (d: Data, week: number, id: string) => d.checks[week]?.[id] ?? [];
export const score = (d: Data, week: number) => {
  let done = 0, total = 0;
  for (const h of d.habits) if (live(h, week)) { total += h.per; done += Math.min(h.per, checksOf(d, week, h.id).length); }
  return { done, total, f: total ? done / total : 0 };
};
// Writing helpers
export const toggle = (week: number, id: string, day: number) => (d: Data): Data => {
  const cur = checksOf(d, week, id), next = cur.includes(day) ? cur.filter(x => x !== day) : [...cur, day].sort();
  return { ...d, checks: { ...d.checks, [week]: { ...d.checks[week], [id]: next } } };
};
