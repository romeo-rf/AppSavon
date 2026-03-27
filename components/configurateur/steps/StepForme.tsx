import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { SoapShape } from '@/types'

interface Props { onSelect: (shape: SoapShape) => void }

const OPTIONS: { value: SoapShape; label: string; emoji: string; desc: string }[] = [
  { value: 'rectangle', label: 'Rectangle arrondi', emoji: '▬', desc: 'Classique et facile à tenir' },
  { value: 'ovale', label: 'Ovale', emoji: '⬭', desc: 'Ergonomique, doux en main' },
  { value: 'rond', label: 'Rond', emoji: '⬤', desc: 'Simple et symétrique' },
  { value: 'coeur', label: 'Cœur', emoji: '❤️', desc: 'Idéal pour offrir' },
]

export function StepForme({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Quelle forme ?</Text>
      {OPTIONS.map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => onSelect(opt.value)}
          accessibilityRole="button"
          accessibilityLabel={`${opt.label} — ${opt.desc}`}
        >
          <Text style={styles.emoji}>{opt.emoji}</Text>
          <View style={styles.info}>
            <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
            <Text style={[styles.desc, { color: colors.textSecondary }]}>{opt.desc}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: 16, borderWidth: 2, marginBottom: 12 },
  emoji: { fontSize: 32, width: 40, textAlign: 'center' },
  info: { flex: 1 },
  label: { fontSize: 17, fontWeight: '600' },
  desc: { fontSize: 13, marginTop: 2 },
})
