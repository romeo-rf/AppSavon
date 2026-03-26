import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { Texture } from '@/types'

interface Props { onSelect: (texture: Texture) => void }

const OPTIONS: { value: Texture; label: string; emoji: string; desc: string }[] = [
  { value: 'lisse', label: 'Lisse', emoji: '🪄', desc: 'Doux et crémeux' },
  { value: 'exfoliant_leger', label: 'Légèrement exfoliant', emoji: '✨', desc: 'Légère exfoliation douce' },
  { value: 'exfoliant_fort', label: 'Très exfoliant', emoji: '💪', desc: 'Gommage intense' },
]

export function StepTexture({ onSelect }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Quelle texture ?</Text>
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
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20, borderRadius: 16, borderWidth: 2, marginBottom: 14 },
  emoji: { fontSize: 32 },
  info: { flex: 1 },
  label: { fontSize: 17, fontWeight: '600' },
  desc: { fontSize: 13, marginTop: 2 },
})
