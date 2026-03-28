import { View, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Button } from './Button'

interface EmptyStateProps {
  title: string
  description?: string
  ctaLabel?: string
  onCta?: () => void
  ctaAccessibilityHint?: string
}

export function EmptyState({ title, description, ctaLabel, onCta, ctaAccessibilityHint }: EmptyStateProps) {
  const colors = useColors()

  return (
    <View style={styles.container}>
      <Text style={[Typography.sectionTitle, { color: colors.text, textAlign: 'center' }]}>
        {title}
      </Text>
      {description ? (
        <Text style={[Typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
          {description}
        </Text>
      ) : null}
      {ctaLabel && onCta ? (
        <Button
          label={ctaLabel}
          onPress={onCta}
          variant="primary"
          accessibilityHint={ctaAccessibilityHint}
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
