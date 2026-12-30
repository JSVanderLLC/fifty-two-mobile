import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { perText } from '@/components/rows';
import { Screen } from '@/components/Screen';
import { Glass, Hair, Ring, T } from '@/components/ui';
import { at, monday, pos, short, shortY, weekOf } from '@/lib/dates';
import { useToday } from '@/lib/now';
import { checksOf, live, score, useStore } from '@/lib/store';
import { useTheme } from '@/theme';

export default function Cycle() {
  const t = useTheme(), { data } = useStore(), today = useToday(), cur = weekOf(today), here = pos(cur, data.start);
  const [off, setOff] = useState(0), [w, setW] = useState(0);
  const cyc = here.cycle + off, first = at(data.start, cyc, 1), n = off > 0 ? 0 : off < 0 ? 52 : here.n;
  const Arrow = ({ d }: { d: number }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={d < 0 ? 'Previous cycle' : 'Next cycle'} onPress={() => setOff(off + d)} style={{ width: 40, height: 44, alignItems: 'center', justifyContent: 'center' }}>
      <T s={26} w="300">{d < 0 ? '‹' : '›'}</T>
    </Pressable>);
  // Rhythm: share of planned habit check-ins done, for each week of this cycle so far.
  const pts: [number, number][] = [];
  for (let k = 1; k <= 52; k++) { const wk = at(data.start, cyc, k); if (wk > cur) break; const s = score(data, wk); if (s.total) pts.push([k, s.f]); }
  const H = 90, X = (k: number) => ((k - 1) / 51) * w, Y = (f: number) => H - 4 - f * (H - 8);
  const line = pts.map(([k, f], i) => `${i ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(f).toFixed(1)}`).join('');
  const active = data.habits.filter(h => live(h, cur));
  return (
    <Screen>
      <Glass>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <T s={40} w="300" style={{ flex: 1, letterSpacing: -1.5 }}>{off === 0 ? 'Cycle' : off > 0 ? 'Ahead' : 'Past'}</T>
          <Ring f={n / 52} size={76} label={`Week ${n} of 52`}><T s={22}>{n}</T><T s={12} c={t.text2}>of 52</T></Ring>
          <Arrow d={-1} /><Arrow d={1} />
        </View>
        <T c={t.text2} style={{ marginTop: 6 }}>{shortY(monday(first))} to {shortY(monday(first + 51) + 6)}. {off > 0 ? 'All 52 weeks still ahead.' : off < 0 ? 'All 52 weeks behind you.' : n === 52 ? 'The last week.' : `${52 - n} weeks to go.`}</T>
        {[0, 1, 2, 3].map(q => (
          <View key={q} style={{ marginTop: 18 }}>
            <T s={14} c={t.text2} style={{ marginBottom: 6 }}>Weeks {q * 13 + 1} to {q * 13 + 13}, from {short(monday(first + q * 13))}</T>
            <View style={{ flexDirection: 'row', gap: 3 }}>
              {Array.from({ length: 13 }, (_, i) => {
                const k = q * 13 + i + 1, wk = first + k - 1, s = score(data, wk), isNow = wk === cur;
                return (
                  <View key={k} accessible accessibilityLabel={`Week ${k}, ${s.done} of ${s.total} done`} style={{ flex: 1, alignItems: 'center' }}>
                    <View style={{ width: '100%', height: 44, borderRadius: 7, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: wk < cur ? t.inkSoft : t.track, borderWidth: isNow ? 1.5 : 0, borderColor: t.ink }}>
                      {wk <= cur && <View style={{ height: `${Math.round(s.f * 100)}%`, backgroundColor: t.ink }} />}
                    </View>
                    <T s={11} c={isNow ? t.text : t.text2} w={isNow ? '700' : '400'} style={{ marginTop: 3 }}>{k}</T>
                  </View>);
              })}
            </View>
          </View>))}
        <T s={14} c={t.text2} style={{ marginTop: 14 }}>A week fills as you do what you planned.</T>
      </Glass>
      <Glass>
        <T s={20} w="500">Rhythm</T>
        <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ marginTop: 10 }}>
          {pts.length < 2 ? <T c={t.text2}>A line appears here once two weeks have habits in them. It shows how much of each week you did.</T> : (
            <View accessible accessibilityRole="image" accessibilityLabel={`Share of habits done each week. ${Math.round(pts[pts.length - 1][1] * 100)}% in the latest week.`}>
              <Svg width={w} height={H}>
                <Path d={`M0 4H${w}M0 ${H / 2}H${w}M0 ${H - 4}H${w}`} stroke={t.track} strokeWidth={1} />
                <Path d={`${line}L${X(pts[pts.length - 1][0]).toFixed(1)} ${H - 4}L${X(pts[0][0]).toFixed(1)} ${H - 4}Z`} fill={t.inkSoft} />
                <Path d={line} stroke={t.ink} strokeWidth={1.6} fill="none" strokeLinejoin="round" />
              </Svg>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                {['Week 1', '13', '26', '39', '52'].map(x => <T key={x} s={13} c={t.text2}>{x}</T>)}
              </View>
            </View>)}
        </View>
      </Glass>
      <Glass>
        <T s={20} w="500">Habit consistency</T>
        {active.length === 0 && <T c={t.text2} style={{ marginTop: 10 }}>No habits yet.</T>}
        {active.map((h, i) => {
          let got = 0, of = 0;
          for (let k = 0; k < 4; k++) if (live(h, cur - k)) { of += h.per; got += Math.min(h.per, checksOf(data, cur - k, h.id).length); }
          const pc = of ? Math.round((got / of) * 100) : 0;
          return (
            <View key={h.id}>
              {i > 0 && <Hair />}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60 }}>
                <View style={{ flex: 1 }}><T w="600">{h.title}</T><T s={14} c={t.text2}>{perText(h)}</T></View>
                <View accessible accessibilityRole="image" accessibilityLabel="Last 13 weeks" style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 30 }}>
                  {Array.from({ length: 13 }, (_, k) => {
                    const wk = cur - 12 + k, f = Math.min(1, checksOf(data, wk, h.id).length / h.per);
                    return <View key={k} style={{ width: 4, height: 30, borderRadius: 2, backgroundColor: t.track, justifyContent: 'flex-end', overflow: 'hidden', opacity: live(h, wk) ? 1 : 0.4 }}><View style={{ height: `${f * 100}%`, backgroundColor: t.ink }} /></View>;
                  })}
                </View>
                <Ring f={pc / 100} size={44} label={`${pc}% over 4 weeks`}><T s={13} w="500">{pc}</T></Ring>
              </View>
            </View>);
        })}
        {active.length > 0 && <T s={14} c={t.text2} style={{ marginTop: 10 }}>Bars show the last 13 weeks. The ring is the last 4 weeks, in percent.</T>}
      </Glass>
    </Screen>
  );
}
