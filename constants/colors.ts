import { useColorScheme } from 'react-native'

export const LightColors = {
  background: '#FAFAF8',
  surface: '#FFFFFF',
  primary: '#8B4513',       // contrast 5.2:1 sur blanc ✅ WCAG AA
  primaryLight: '#FDF5EE',
  text: '#1A1A1A',          // contrast 16:1 ✅
  textSecondary: '#555555', // contrast 7:1 ✅
  textTertiary: '#888888',
  danger: '#C0392B',        // contrast 5.1:1 ✅
  border: '#E0D8D0',
  accent: '#F5ECD0',
} as const

export const DarkColors = {
  background: '#1A1510',
  surface: '#2A2018',
  primary: '#D4956A',       // contrast 4.8:1 sur fond sombre ✅ WCAG AA
  primaryLight: '#3A2E24',
  text: '#F5F0E8',          // contrast 15:1 ✅
  textSecondary: '#B0A090', // contrast 4.6:1 ✅
  textTertiary: '#8A7060',
  danger: '#E74C3C',
  border: '#3A2E24',
  accent: '#2E2218',
} as const

export type ColorTheme = typeof LightColors

export function useColors(): ColorTheme {
  const scheme = useColorScheme()
  return scheme === 'dark' ? DarkColors : LightColors
}
