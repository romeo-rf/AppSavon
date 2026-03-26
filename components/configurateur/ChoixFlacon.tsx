import { useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import type { SoapFormat, SoapShape } from '@/types'

interface Props {
  onComplete: (format: SoapFormat, shape: SoapShape) => void
}

const SHAPE_OPTIONS_SOLIDE: { value: SoapShape; label: string }[] = [
  { value: 'rectangle', label: '▬ Rectangle' },
  { value: 'ovale', label: '⬭ Ovale' },
  { value: 'coeur', label: '❤️ Cœur' },
  { value: 'etoile', label: '⭐ Étoile' },
]

export function ChoixFlacon({ onComplete }: Props) {
  const colors = useColors()
  const [format, setFormat] = useState<SoapFormat | null>(null)
  const [shape, setShape] = useState<SoapShape | null>(null)

  const handleFormatSelect = (f: SoapFormat) => {
    setFormat(f)
    if (f === 'liquide') {
      setShape('bouteille_pompe')
    } else {
      setShape(null)
    }
  }

  const canStart = format !== null && shape !== null

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Créer mon savon</Text>

      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Choisis ton format</Text>
      <View style={styles.formatRow}>
        {(['solide', 'liquide'] as SoapFormat[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[
              styles.formatCard,
              {
                backgroundColor: format === f ? colors.primaryLight : colors.surface,
                borderColor: format === f ? colors.primary : colors.border,
              },
            ]}
            onPress={() => handleFormatSelect(f)}
            accessibilityRole="radio"
            accessibilityState={{ selected: format === f }}
            accessibilityLabel={f === 'solide' ? 'Savon solide' : 'Savon liquide'}
          >
            <Text style={styles.formatEmoji}>{f === 'solide' ? '🧼' : '🧴'}</Text>
            <Text style={[styles.formatLabel, { color: format === f ? colors.primary : colors.text }]}>
              {f === 'solide' ? 'Solide' : 'Liquide'}
            </Text>
            <Text style={[styles.formatDesc, { color: colors.textTertiary }]}>
              {f === 'solide' ? 'Savon en barre traditionnel' : 'Gel lavant ou shampooing'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {format === 'solide' && (
        <>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Choisis la forme</Text>
          <View style={styles.shapeRow}>
            {SHAPE_OPTIONS_SOLIDE.map(opt => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.shapeChip,
                  {
                    backgroundColor: shape === opt.value ? colors.primary : colors.accent,
                    borderColor: shape === opt.value ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setShape(opt.value)}
                accessibilityRole="radio"
                accessibilityState={{ selected: shape === opt.value }}
                accessibilityLabel={opt.label}
              >
                <Text style={[styles.shapeLabel, { color: shape === opt.value ? colors.surface : colors.text }]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {canStart && (
        <TouchableOpacity
          style={[styles.startBtn, { backgroundColor: colors.primary }]}
          onPress={() => onComplete(format!, shape!)}
          accessibilityRole="button"
          accessibilityLabel="Créer mon savon"
        >
          <Text style={[styles.startBtnText, { color: colors.surface }]}>Créer mon savon →</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, paddingTop: 48, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 16, marginBottom: 16, marginTop: 24 },
  formatRow: { flexDirection: 'row', gap: 12 },
  formatCard: {
    flex: 1, borderRadius: 16, padding: 20,
    borderWidth: 2, alignItems: 'center',
  },
  formatEmoji: { fontSize: 36, marginBottom: 8 },
  formatLabel: { fontSize: 16, fontWeight: 'bold' },
  formatDesc: { fontSize: 12, textAlign: 'center', marginTop: 4 },
  shapeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  shapeChip: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
    borderWidth: 1,
  },
  shapeLabel: { fontSize: 15 },
  startBtn: {
    borderRadius: 12, padding: 16,
    alignItems: 'center', marginTop: 32,
  },
  startBtnText: { fontWeight: 'bold', fontSize: 16 },
})
