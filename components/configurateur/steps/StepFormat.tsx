import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { SoapFormat } from '@/types'

interface Props {
  onSelect: (format: SoapFormat) => void
}

const OPTIONS: { value: SoapFormat; emoji: string; label: string; desc: string }[] = [
  { value: 'solide', emoji: '🧼', label: 'Solide', desc: 'Savon en barre traditionnel' },
  { value: 'liquide', emoji: '🧴', label: 'Liquide', desc: 'Gel lavant ou shampooing' },
]

export function StepFormat({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Quel format ?</Text>
      <View style={styles.row}>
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
            <Text style={[styles.desc, { color: colors.textTertiary }]}>{opt.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 32, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 16 },
  card: { flex: 1, borderRadius: 20, padding: 24, alignItems: 'center', borderWidth: 2 },
  emoji: { fontSize: 48, marginBottom: 12 },
  label: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  desc: { fontSize: 12, textAlign: 'center' },
})
