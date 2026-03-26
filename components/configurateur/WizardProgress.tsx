import { View, Text, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'

interface Props {
  current: number
  total: number
  label: string
}

export function WizardProgress({ current, total, label }: Props) {
  const colors = useColors()
  const pct = (current / total) * 100
  return (
    <View style={styles.container}>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View style={[styles.fill, { width: `${pct}%` as any, backgroundColor: colors.primary }]} />
      </View>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, paddingTop: 52, paddingBottom: 8 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
  label: { fontSize: 12, marginTop: 6, textAlign: 'center' },
})
