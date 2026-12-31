import { Platform, useColorScheme } from 'react-native';
import { useStore } from '@/lib/store';

// Soft glass: frosted panels over a quiet backdrop, one ink colour.
// A palette changes the backdrop and the ink; text and glass stay neutral so every palette reads the same.
type Tone = { page: string; art: [string, string, string]; ink: string; onInk: string };
export const PALETTES: Record<string, { name: string; light: Tone; dark: Tone }> = {
  stone: { name: 'Stone',
    light: { page: '#E8E5E0', art: ['#FBFAF8', '#CFD6DE', '#DCCFC0'], ink: '#1D2129', onInk: '#FFFFFF' },
    dark: { page: '#121418', art: ['#2B3038', '#1E2530', '#2A2622'], ink: '#F2F2F0', onInk: '#14161A' } },
  sage: { name: 'Sage',
    light: { page: '#E3E7DF', art: ['#F7F9F4', '#C6D6CB', '#DAD6BF'], ink: '#2F5D46', onInk: '#FFFFFF' },
    dark: { page: '#111614', art: ['#26322C', '#1A2A25', '#2B2B1F'], ink: '#A9D4BC', onInk: '#0F1612' } },
  tide: { name: 'Tide',
    light: { page: '#DFE7EA', art: ['#F5FAFB', '#B9D2DD', '#CFD9D2'], ink: '#1F5F73', onInk: '#FFFFFF' },
    dark: { page: '#0F1518', art: ['#22343D', '#152730', '#202B26'], ink: '#9CD3E3', onInk: '#0D1417' } },
  dusk: { name: 'Dusk',
    light: { page: '#E5E3EC', art: ['#F9F8FC', '#C8CBE8', '#E5CFDD'], ink: '#4A4A8A', onInk: '#FFFFFF' },
    dark: { page: '#121220', art: ['#2C2B47', '#1B2239', '#34243B'], ink: '#BDBAF2', onInk: '#121220' } },
  sand: { name: 'Sand',
    light: { page: '#EDE4D8', art: ['#FCF8F1', '#E9CDAE', '#DDC9B8'], ink: '#96491F', onInk: '#FFFFFF' },
    dark: { page: '#17130F', art: ['#34291E', '#2B2017', '#2F2620'], ink: '#EBB98C', onInk: '#17130F' } },
};
const alpha = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
export function buildTheme(id: string, dark: boolean) {
  const p = PALETTES[id] ?? PALETTES.stone, tone = dark ? p.dark : p.light;
  return {
    dark, ...tone, inkSoft: alpha(tone.ink, dark ? 0.2 : 0.16),
    ...(dark
      ? { glass: 'rgba(255,255,255,0.06)', glassSolid: '#1B1E23', border: 'rgba(255,255,255,0.13)', fill: 'rgba(255,255,255,0.07)', track: 'rgba(255,255,255,0.12)', text: '#F2F2F0', text2: '#B6BAC1', text3: '#9EA2AA' }
      : { glass: 'rgba(255,255,255,0.52)', glassSolid: '#F4F2EF', border: 'rgba(255,255,255,0.85)', fill: 'rgba(29,33,41,0.055)', track: 'rgba(29,33,41,0.10)', text: '#1D2129', text2: '#555B66', text3: '#666C77' }),
  };
}
export type Theme = ReturnType<typeof buildTheme>;
export const useTheme = (): Theme => {
  const { palette, look } = useStore().data, phone = useColorScheme();
  return buildTheme(palette, (look === 'auto' ? phone : look) === 'dark');
};
export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' }) as string;
export const radius = { panel: 30, control: 14 };
