import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Shadows } from '@/constants/shadows'

interface Props {
  label: string
  onPress: () => void
  disabled?: boolean
  loading?: boolean
  showArrow?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
  showArrow = true,
  accessibilityLabel,
  accessibilityHint,
}: Props) {
  const colors = useColors()
  const isDisabled = disabled || loading

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={styles.touchable}
    >
      <LinearGradient
        colors={isDisabled ? [colors.buttonDisabledBg, colors.buttonDisabledBg] : colors.primaryGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.button}
      >
        {loading ? (
          <ActivityIndicator color="#fff" accessibilityLabel="Chargement" />
        ) : (
          <>
            <Text style={[styles.label, isDisabled && { color: colors.buttonDisabledText }]}>
              {label}
            </Text>
            {showArrow && (
              <Text style={[styles.arrow, isDisabled && { color: colors.buttonDisabledText }]}>
                →
              </Text>
            )}
          </>
        )}
      </LinearGradient>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  touchable: {
    minHeight: 44,
  },
  button: {
    height: 64,
    borderRadius: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...Shadows.lg,
  },
  label: {
    ...Typography.ctaButton,
    color: '#ffffff',
  },
  arrow: {
    ...Typography.ctaButton,
    color: '#ffffff',
  },
})
