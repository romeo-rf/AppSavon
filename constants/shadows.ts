import { Platform } from 'react-native'

const base = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
}

export const Shadows = {
  sm: {
    ...base,
    shadowOpacity: Platform.OS === 'ios' ? 0.04 : 0,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    ...base,
    shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    ...base,
    shadowOpacity: Platform.OS === 'ios' ? 0.12 : 0,
    shadowRadius: 16,
    elevation: 8,
  },
} as const

// En dark mode, réduire l'opacité des ombres de 50%
export const DarkShadows = {
  sm: { ...Shadows.sm, shadowOpacity: Platform.OS === 'ios' ? 0.02 : 0, elevation: 1 },
  md: { ...Shadows.md, shadowOpacity: Platform.OS === 'ios' ? 0.04 : 0, elevation: 2 },
  lg: { ...Shadows.lg, shadowOpacity: Platform.OS === 'ios' ? 0.06 : 0, elevation: 4 },
} as const

export type ShadowLevel = keyof typeof Shadows
