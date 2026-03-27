import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { Mousse } from '@/types'

interface Props { onSelect: (mousse: Mousse) => void }

const OPTIONS: { value: Mousse; label: string; emoji: string }[] = [
  { value: 'peu_moussant', label: 'Peu moussant', emoji: '🫧' },
  { value: 'moussant', label: 'Moussant', emoji: '🫧🫧' },
  { value: 'tres_moussant', label: 'Très moussant', emoji: '🫧🫧🫧' },
]

export function StepMousse({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Quelle mousse ?</Text>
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
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20, borderRadius: 16, borderWidth: 2, marginBottom: 14 },
  emoji: { fontSize: 28 },
  label: { fontSize: 17, fontWeight: '600' },
})
