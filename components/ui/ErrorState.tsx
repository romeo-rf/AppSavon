import { View, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Button } from './Button'

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

export function ErrorState({ message = 'Une erreur est survenue.', onRetry }: ErrorStateProps) {
  const colors = useColors()

  return (
    <View style={styles.container} accessibilityRole="alert" accessible>
      <Text style={[Typography.body, { color: colors.danger, textAlign: 'center' }]}>
        {message}
      </Text>
      {onRetry ? (
        <Button
          label="Réessayer"
          onPress={onRetry}
          variant="outline"
          accessibilityHint="Relance la requête"
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
})
