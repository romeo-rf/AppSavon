import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Shadows } from '@/constants/shadows'
import type { ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps {
  label: string
  onPress: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  disabled?: boolean
  iconLeft?: ReactNode
  iconRight?: ReactNode
  accessibilityLabel?: string
  accessibilityHint?: string
}

const HEIGHT: Record<ButtonSize, number> = { sm: 40, md: 52, lg: 64 }
const FONT_SIZE: Record<ButtonSize, number> = { sm: 14, md: 16, lg: 18 }
const H_PAD: Record<ButtonSize, number> = { sm: Spacing.md, md: Spacing.lg, lg: Spacing.lg }

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  iconLeft,
  iconRight,
  accessibilityLabel,
  accessibilityHint,
}: ButtonProps) {
  const colors = useColors()
  const isDisabled = disabled || loading

  const labelStyle = [
    Typography.body,
    { fontSize: FONT_SIZE[size], fontFamily: Typography.ctaButton.fontFamily },
    getTextColor(variant, colors, isDisabled),
  ]

  const content = loading ? (
    <ActivityIndicator
      color={variant === 'primary' || variant === 'danger' ? colors.buttonPrimaryText : colors.primary}
      accessibilityLabel="Chargement"
    />
  ) : (
    <>
      {iconLeft}
      <Text style={labelStyle}>{label}</Text>
      {iconRight}
    </>
  )

  const touchableProps = {
    onPress,
    disabled: isDisabled,
    activeOpacity: 0.8,
    accessibilityRole: 'button' as const,
    accessibilityLabel: accessibilityLabel ?? label,
    accessibilityHint,
    accessibilityState: { disabled: isDisabled, busy: loading },
    style: [styles.touchable, { minHeight: Math.max(HEIGHT[size], 44) }],
  }

  if (variant === 'primary') {
    return (
      <TouchableOpacity {...touchableProps}>
        <LinearGradient
          colors={isDisabled ? [colors.buttonDisabledBg, colors.buttonDisabledBg] : colors.primaryGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.base, styles.row, { height: HEIGHT[size], paddingHorizontal: H_PAD[size] }, Shadows.md]}
        >
          {content}
        </LinearGradient>
      </TouchableOpacity>
    )
  }

  return (
    <TouchableOpacity {...touchableProps}>
      <View style={[
        styles.base,
        styles.row,
        { height: HEIGHT[size], paddingHorizontal: H_PAD[size] },
        getContainerStyle(variant, colors, isDisabled),
      ]}>
        {content}
      </View>
    </TouchableOpacity>
  )
}

function getContainerStyle(
  variant: ButtonVariant,
  colors: ReturnType<typeof useColors>,
  isDisabled: boolean,
) {
  if (isDisabled) {
    return { backgroundColor: variant === 'text' ? 'transparent' : colors.buttonDisabledBg }
  }
  switch (variant) {
    case 'secondary':  return { backgroundColor: colors.primaryLight }
    case 'outline':    return { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary }
    case 'text':       return { backgroundColor: 'transparent' }
    case 'danger':     return { backgroundColor: colors.danger }
    default:           return {}
  }
}

function getTextColor(
  variant: ButtonVariant,
  colors: ReturnType<typeof useColors>,
  isDisabled: boolean,
) {
  if (isDisabled) return { color: colors.buttonDisabledText }
  switch (variant) {
    case 'primary':   return { color: colors.buttonPrimaryText }
    case 'secondary': return { color: colors.primary }
    case 'outline':   return { color: colors.primary }
    case 'text':      return { color: colors.primary }
    case 'danger':    return { color: colors.buttonPrimaryText }
  }
}

const styles = StyleSheet.create({
  touchable: {
    borderRadius: 9999,
    overflow: 'hidden',
  },
  base: {
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
})
