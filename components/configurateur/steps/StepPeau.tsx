import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { useColors } from '@/constants/colors'
import type { BodyZone, SkinType, SkinTypeCheveux } from '@/types'

interface Props {
  zone: BodyZone
  onSelect: (skinType: SkinType | SkinTypeCheveux) => void
}

const OPTIONS_STANDARD: { value: SkinType; label: string; emoji: string }[] = [
  { value: 'seche', label: 'Sèche', emoji: '🏜️' },
  { value: 'grasse', label: 'Grasse', emoji: '💧' },
  { value: 'mixte', label: 'Mixte', emoji: '☯️' },
  { value: 'sensible', label: 'Sensible', emoji: '🌸' },
  { value: 'normale', label: 'Normale', emoji: '✨' },
]

const OPTIONS_CHEVEUX: { value: SkinTypeCheveux; label: string; emoji: string }[] = [
  { value: 'sec', label: 'Sec', emoji: '🏜️' },
  { value: 'gras', label: 'Gras', emoji: '💧' },
  { value: 'sensible', label: 'Sensible', emoji: '🌸' },
  { value: 'fin', label: 'Fin', emoji: '🪶' },
  { value: 'epais', label: 'Épais', emoji: '🦁' },
  { value: 'frises', label: 'Frisés', emoji: '🌀' },
  { value: 'boucles', label: 'Bouclés', emoji: '〰️' },
  { value: 'afro', label: 'Afro', emoji: '✊' },
  { value: 'colores', label: 'Colorés', emoji: '🎨' },
  { value: 'lisses', label: 'Lisses', emoji: '➡️' },
]

export function StepPeau({ zone, onSelect }: Props) {
  const colors = useColors()
  const options = zone === 'cheveux' ? OPTIONS_CHEVEUX : OPTIONS_STANDARD
  const title = zone === 'cheveux' ? 'Quel type de cheveux ?' : 'Quel type de peau ?'
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>{title}</Text>
      {options.map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => onSelect(opt.value as any)}
          accessibilityRole="button"
          accessibilityLabel={opt.label}
        >
          <Text style={styles.emoji}>{opt.emoji}</Text>
          <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 },
  question: { fontSize: 26, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: 16, borderWidth: 2, marginBottom: 12 },
  emoji: { fontSize: 28 },
  label: { fontSize: 17, fontWeight: '600' },
})
