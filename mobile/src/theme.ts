import { useColorScheme } from 'react-native';

const light = {
  bg: '#F6F5F1',
  card: '#FFFFFF',
  text: '#1F2A2E',
  muted: '#6B7A80',
  primary: '#2F7D6D', // xanh rêu dịu — gợi cảm giác bình yên
  primarySoft: '#DCEFE9',
  accent: '#E9A23B',
  water: '#3B82C4',
  danger: '#C2543B',
  border: '#E6E3DC',
};

const dark: typeof light = {
  bg: '#12181A',
  card: '#1B2326',
  text: '#ECEFEF',
  muted: '#93A3A8',
  primary: '#5CC2A9',
  primarySoft: '#1F3A34',
  accent: '#F0B85C',
  water: '#6AAEEB',
  danger: '#E57A61',
  border: '#2A3437',
};

export type Palette = typeof light;

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };
export const space = (n: number) => n * 4;
