import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { dayOf } from './dates';

/** Today's day number, refreshed when the app comes back to the front. */
export function useToday() {
  const [day, setDay] = useState(() => dayOf(new Date()));
  useEffect(() => {
    const tick = () => setDay(dayOf(new Date()));
    const sub = AppState.addEventListener('change', s => { if (s === 'active') tick(); });
    const id = setInterval(tick, 60000);
    return () => { sub.remove(); clearInterval(id); };
  }, []);
  return day;
}
