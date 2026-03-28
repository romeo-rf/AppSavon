import { View, ActivityIndicator, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Spacing } from '@/constants/spacing'

interface LoadingScreenProps {
  fullScreen?: boolean
  size?: 'small' | 'large'
}

export function LoadingScreen({ fullScreen = true, size = 'large' }: LoadingScreenProps) {
  const colors = useColors()

  return (
    <View
      style={[styles.container, fullScreen && styles.fullScreen]}
      accessible
      accessibilityLabel="Chargement en cours"
      accessibilityRole="progressbar"
    >
      <ActivityIndicator size={size} color={colors.primary} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  fullScreen: {
    flex: 1,
  },
})
