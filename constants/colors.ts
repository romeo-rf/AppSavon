import { useSettingsStore } from '@/store/useSettingsStore'

export const LightColors = {
  background: '#f9f9f7',
  surface: '#ffffff',
  primary: '#6c2f00',
  primaryGradient: ['#6c2f00', '#8b4513'] as [string, string],
  primaryLight: '#FDF5EE',
  text: '#1a1c1b',
  textSecondary: '#54433a',
  textTertiary: '#877369',
  danger: '#C0392B',
  border: '#e8e8e6',
  accent: '#F5ECD0',
  filterPillActive: '#6c2f00',
  filterPillInactive: '#e7e2da',
  filterPillTextActive: '#ffffff',
  filterPillTextInactive: '#494741',
  searchBg: '#e7e2da',
  overlay: 'rgba(108,47,0,0.6)',
  // Input states
  inputBg: '#f4f1ec',
  inputBorder: '#d4cfc8',
  inputFocus: '#6c2f00',
  inputError: '#C0392B',
  // Button disabled
  buttonDisabledBg: '#d4cfc8',
  buttonDisabledText: '#a09990',
  buttonPrimaryText: '#ffffff',
  // Badge semantic colors
  badgeSuccess: '#2E7D32',
  badgeWarning: '#F57C00',
} as const

export const DarkColors = {
  background: '#1A1510',
  surface: '#2A2018',
  primary: '#D4956A',
  primaryGradient: ['#D4956A', '#B8763A'] as [string, string],
  primaryLight: '#3A2E24',
  text: '#F5F0E8',
  textSecondary: '#B0A090',
  textTertiary: '#8A7060',
  danger: '#E74C3C',
  border: '#3A2E24',
  accent: '#2E2218',
  filterPillActive: '#D4956A',
  filterPillInactive: '#3A2E24',
  filterPillTextActive: '#1A1510',
  filterPillTextInactive: '#B0A090',
  searchBg: '#3A2E24',
  overlay: 'rgba(0,0,0,0.7)',
  // Input states
  inputBg: '#332518',
  inputBorder: '#4A3828',
  inputFocus: '#D4956A',
  inputError: '#E74C3C',
  // Button disabled
  buttonDisabledBg: '#3A2E24',
  buttonDisabledText: '#6A5A50',
  buttonPrimaryText: '#ffffff',
  // Badge semantic colors
  badgeSuccess: '#4CAF50',
  badgeWarning: '#FFB74D',
} as const

export type ColorTheme = {
  background: string
  surface: string
  primary: string
  primaryGradient: [string, string]
  primaryLight: string
  text: string
  textSecondary: string
  textTertiary: string
  danger: string
  border: string
  accent: string
  filterPillActive: string
  filterPillInactive: string
  filterPillTextActive: string
  filterPillTextInactive: string
  searchBg: string
  overlay: string
  inputBg: string
  inputBorder: string
  inputFocus: string
  inputError: string
  buttonDisabledBg: string
  buttonDisabledText: string
  buttonPrimaryText: string
  badgeSuccess: string
  badgeWarning: string
}

export function useColors(): ColorTheme {
  const darkMode = useSettingsStore(s => s.darkMode)
  return darkMode ? DarkColors : LightColors
}
