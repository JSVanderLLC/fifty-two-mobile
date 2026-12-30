import { useColorScheme, Platform } from 'react-native';

// Soft glass: frosted panels over a quiet backdrop, one ink colour.
// Same values as the web version of 52, so the two look like one product.
const light = {
  dark: false,
  page: '#E8E5E0', art: ['#FBFAF8', '#CFD6DE', '#DCCFC0'],
  glass: 'rgba(255,255,255,0.52)', glassSolid: '#F4F2EF', border: 'rgba(255,255,255,0.85)',
  fill: 'rgba(29,33,41,0.055)', track: 'rgba(29,33,41,0.10)', line: 'rgba(29,33,41,0.08)',
  text: '#1D2129', text2: '#555B66', text3: '#666C77',
  ink: '#1D2129', onInk: '#FFFFFF', inkSoft: 'rgba(29,33,41,0.14)',
};
const dark: typeof light = {
  dark: true,
  page: '#121418', art: ['#2B3038', '#1E2530', '#2A2622'],
  glass: 'rgba(255,255,255,0.06)', glassSolid: '#1B1E23', border: 'rgba(255,255,255,0.13)',
  fill: 'rgba(255,255,255,0.07)', track: 'rgba(255,255,255,0.12)', line: 'rgba(255,255,255,0.09)',
  text: '#F2F2F0', text2: '#B6BAC1', text3: '#9EA2AA',
  ink: '#F2F2F0', onInk: '#14161A', inkSoft: 'rgba(242,242,240,0.16)',
};
export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' }) as string;
export const radius = { panel: 30, control: 14 };
