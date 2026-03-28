import { View, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'

interface Props {
  step: number
  totalSteps: number
  label?: string
}

export function WizardProgress({ step, totalSteps, label }: Props) {
  const colors = useColors()
  const pct = (step / totalSteps) * 100
  const stepLabel = label ?? `ÉTAPE ${String(step).padStart(2, '0')}`

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={[styles.stepLabel, { color: colors.textSecondary }]}>{stepLabel}</Text>
        <Text style={[styles.counter, { color: colors.textSecondary }]}>{step} / {totalSteps}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View style={[styles.fill, { width: `${pct}%` as any, backgroundColor: colors.primary }]} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
  },
  counter: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
  },
  track: {
    height: 2,
    borderRadius: 9999,
    overflow: 'hidden',
  },
  fill: {
    height: 2,
    borderRadius: 9999,
  },
})
