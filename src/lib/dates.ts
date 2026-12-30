// The calendar engine. A day is a whole number of days since 1970 in the
// phone's own calendar; a week is a whole number of Monday-first weeks.
// Cycles are 52 consecutive weeks (364 days) from a start week the person
// picks, and the next cycle begins the day after. There is no January reset.
export const DAY = 86400000;
export const dayOf = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
export const weekOf = (day: number) => Math.floor((day + 3) / 7); // 1970-01-01 was a Thursday
export const monday = (week: number) => week * 7 - 3;
export const toDate = (day: number) => { const u = new Date(day * DAY); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); };
/** Week 1 of the first default cycle: the week of Monday 4 January 2027. */
export const DEFAULT_START = weekOf(Date.UTC(2027, 0, 4) / DAY);
export const pos = (week: number, start: number) => { const d = week - start, c = Math.floor(d / 52); return { cycle: c, n: d - c * 52 + 1 }; };
export const at = (start: number, cycle: number, n: number) => start + cycle * 52 + n - 1;
const fmt = (day: number, o: Intl.DateTimeFormatOptions) => toDate(day).toLocaleDateString(undefined, o);
export const short = (day: number) => fmt(day, { month: 'short', day: 'numeric' });
export const shortY = (day: number) => fmt(day, { month: 'short', day: 'numeric', year: 'numeric' });
export const long = (day: number) => fmt(day, { weekday: 'long', month: 'long', day: 'numeric' });
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
