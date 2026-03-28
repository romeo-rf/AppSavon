import { useEffect, useRef } from 'react'
import { Animated, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

interface Props {
  message: string
  visible: boolean
}

export function Toast({ message, visible }: Props) {
  const colors = useColors()
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(2000),
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start()
    }
  }, [visible, message])

  return (
    <Animated.View
      style={[styles.toast, { opacity, backgroundColor: colors.text }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Text style={[styles.text, { color: colors.background }]}>{message}</Text>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 90,
    left: Spacing.lg,
    right: Spacing.lg,
    borderRadius: 12,
    padding: Spacing.md,
    alignItems: 'center',
    zIndex: 999,
  },
  text: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 14,
  },
})
