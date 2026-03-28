import { View, Text, StyleSheet } from 'react-native'
import type { Soap } from '@/types'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

interface Props { soap: Soap }

export function RecapSavon({ soap }: Props) {
  const colors = useColors()
  return (
    <View
      style={[styles.container, { backgroundColor: colors.surface }]}
      accessibilityLabel={`Récapitulatif du savon ${soap.name}`}
    >
      <View style={[styles.preview, { backgroundColor: soap.color ?? colors.accent }]} />
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]}>{soap.name}</Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>{soap.format} · {soap.body_zone}</Text>
        <Text style={[styles.ingredients, { color: colors.textTertiary }]}>
          {soap.ingredients.length} ingrédient{soap.ingredients.length > 1 ? 's' : ''}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: Spacing.sm2,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: Spacing.sm,
    elevation: 3,
  },
  preview: {
    width: 60,
    height: 70,
    borderRadius: Spacing.sm,
    marginRight: Spacing.md,
  },
  info: { flex: 1, justifyContent: 'center' },
  name: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    lineHeight: Spacing.lg,
  },
  meta: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    marginTop: Spacing.xs,
  },
  ingredients: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    marginTop: 2,
  },
})
