import { View, Text, StyleSheet } from 'react-native'

interface Props {
  step: number
  totalSteps: number
  label?: string
}

export function WizardProgress({ step, totalSteps, label }: Props) {
  const pct = (step / totalSteps) * 100
  const stepLabel = label ?? `ÉTAPE ${String(step).padStart(2, '0')}`

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.stepLabel}>{stepLabel}</Text>
        <Text style={styles.counter}>{step} / {totalSteps}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` as any }]} />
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
    fontFamily: 'Manrope_700Bold',
    fontSize: 12,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: '#54433a',
  },
  counter: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: 'rgba(84,67,58,0.6)',
  },
  track: {
    height: 2,
    borderRadius: 9999,
    backgroundColor: '#e8e8e6',
    overflow: 'hidden',
  },
  fill: {
    height: 2,
    borderRadius: 9999,
    backgroundColor: '#6c2f00',
  },
})
