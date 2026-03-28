import { TouchableOpacity, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

interface ChipProps {
  label: string
  selected?: boolean
  onPress?: () => void
  accessibilityLabel?: string
  accessibilityHint?: string
  style?: StyleProp<ViewStyle>
}

export function Chip({ label, selected = false, onPress, accessibilityLabel, accessibilityHint, style }: ChipProps) {
  const colors = useColors()

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.75}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.filterPillActive : colors.filterPillInactive,
          borderColor: selected ? colors.filterPillActive : colors.border,
        },
        style,
      ]}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ checked: selected }}
    >
      <Text style={[
        Typography.pill,
        { color: selected ? colors.filterPillTextActive : colors.filterPillTextInactive },
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: 9999,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
})
