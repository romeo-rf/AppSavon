import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { BodyZone } from '@/types'

interface Props { onSelect: (zone: BodyZone) => void }

const OPTIONS: { value: BodyZone; emoji: string; label: string }[] = [
  { value: 'visage', emoji: '👤', label: 'Visage' },
  { value: 'corps', emoji: '🧍', label: 'Corps' },
  { value: 'mains', emoji: '🤲', label: 'Mains' },
  { value: 'cheveux', emoji: '💇', label: 'Cheveux' },
]

export function StepZone({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Pour quelle zone ?</Text>
      <View style={styles.grid}>
        {OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => onSelect(opt.value)}
            accessibilityRole="button"
            accessibilityLabel={opt.label}
          >
            <Text style={styles.emoji}>{opt.emoji}</Text>
            <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  card: { width: '47%', borderRadius: 20, padding: 24, alignItems: 'center', borderWidth: 2 },
  emoji: { fontSize: 40, marginBottom: 8 },
  label: { fontSize: 16, fontWeight: '600' },
})
