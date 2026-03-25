import { useEffect, useRef } from 'react'
import { Animated, Text, StyleSheet } from 'react-native'

interface Props {
  message: string
  visible: boolean
}

export function Toast({ message, visible }: Props) {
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
    <Animated.View style={[styles.toast, { opacity }]} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  toast: { position: 'absolute', bottom: 90, left: 24, right: 24, backgroundColor: '#333', borderRadius: 12, padding: 14, alignItems: 'center', zIndex: 999 },
  text: { color: '#fff', fontWeight: '600', fontSize: 14 },
})
