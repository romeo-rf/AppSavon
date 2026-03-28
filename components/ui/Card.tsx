import { View, StyleSheet, useColorScheme } from 'react-native'
import { useColors } from '@/constants/colors'
import { Shadows, DarkShadows } from '@/constants/shadows'
import { Spacing } from '@/constants/spacing'
import type { ReactNode } from 'react'

export type CardVariant = 'elevated' | 'outlined' | 'flat'

interface CardProps {
  children: ReactNode
  variant?: CardVariant
  padding?: number
  borderRadius?: number
  style?: object
}

export function Card({ children, variant = 'elevated', padding = Spacing.md, borderRadius = Spacing.md, style }: CardProps) {
  const colors = useColors()
  const scheme = useColorScheme()
  const shadows = scheme === 'dark' ? DarkShadows : Shadows

  return (
    <View style={[
      styles.base,
      { backgroundColor: colors.surface, borderRadius, padding },
      variant === 'elevated' && shadows.md,
      variant === 'outlined' && { borderWidth: 1, borderColor: colors.border },
      style,
    ]}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
})
