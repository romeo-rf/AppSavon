import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography, Fonts } from '@/constants/typography'
import type { SoapShape } from '@/types'

interface Props { onSelect: (shape: SoapShape) => void; selected?: SoapShape | null }

const OPTIONS: { value: SoapShape; label: string; emoji: string; desc: string }[] = [
  { value: 'rectangle', label: 'Rectangle arrondi', emoji: '▬', desc: 'Classique et facile à tenir' },
  { value: 'ovale', label: 'Ovale', emoji: '⬭', desc: 'Ergonomique, doux en main' },
  { value: 'rond', label: 'Rond', emoji: '⬤', desc: 'Simple et symétrique' },
  { value: 'coeur', label: 'Cœur', emoji: '❤️', desc: 'Idéal pour offrir' },
]

export function StepForme({ onSelect, selected }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.primary }]}>Forme du savon</Text>
      <View style={styles.grid}>
        {OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.value}
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: selected === opt.value ? colors.primary : colors.border,
                shadowColor: colors.text,
              },
              selected === opt.value && { borderWidth: 2 },
            ]}
            onPress={() => onSelect(opt.value)}
            accessibilityRole="button"
            accessibilityLabel={`${opt.label} — ${opt.desc}`}
            activeOpacity={0.8}
          >
            <View style={[styles.emojiContainer, { backgroundColor: colors.accent }]}>
              <Text style={styles.emoji}>{opt.emoji}</Text>
            </View>
            <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
            <Text style={[styles.desc, { color: colors.textTertiary }]} numberOfLines={2}>
              {opt.desc}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    ...Typography.wizardTitle,
    marginBottom: 28,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: '47%',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  emojiContainer: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emoji: {
    fontSize: 26,
  },
  label: {
    fontFamily: Fonts.headingSemiBold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  desc: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 15,
  },
})
