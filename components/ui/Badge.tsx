import { View, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography, Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

export type BadgeVariant = 'default' | 'success' | 'danger' | 'warning' | 'info'

interface BadgeProps {
  label?: string
  count?: number
  dot?: boolean
  variant?: BadgeVariant
  accessibilityLabel?: string
}

export function Badge({ label, count, dot = false, variant = 'default', accessibilityLabel }: BadgeProps) {
  const colors = useColors()
  const bg = getBg(variant, colors)
  const textColor = getTextColor(variant, colors)

  if (dot) {
    return (
      <View
        style={[styles.dot, { backgroundColor: bg }]}
        accessible
        accessibilityLabel={accessibilityLabel ?? label}
      />
    )
  }

  const displayText = count !== undefined ? String(count) : label ?? ''

  return (
    <View
      style={[styles.badge, { backgroundColor: bg }]}
      accessible
      accessibilityLabel={accessibilityLabel ?? displayText}
    >
      <Text style={[Typography.meta, styles.text, { color: textColor }]}>
        {displayText}
      </Text>
    </View>
  )
}

function getBg(variant: BadgeVariant, colors: ReturnType<typeof useColors>) {
  switch (variant) {
    case 'success': return colors.badgeSuccess
    case 'danger':  return colors.danger
    case 'warning': return colors.badgeWarning
    case 'info':    return colors.primary
    default:        return colors.filterPillInactive
  }
}

function getTextColor(variant: BadgeVariant, colors: ReturnType<typeof useColors>) {
  switch (variant) {
    case 'default': return colors.filterPillTextInactive
    default:        return colors.buttonPrimaryText
  }
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 9999,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: Fonts.labelSemiBold,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
})
