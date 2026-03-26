import { useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Créer mon savon</Text>

      <Text style={styles.subtitle}>Choisis ton format</Text>
      <View style={styles.formatRow}>
        {(['solide', 'liquide'] as SoapFormat[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.formatCard, format === f && styles.formatCardSelected]}
            onPress={() => handleFormatSelect(f)}
            accessibilityRole="button"
            accessibilityLabel={f === 'solide' ? 'Savon solide' : 'Savon liquide'}
          >
            <Text style={styles.formatEmoji}>{f === 'solide' ? '🧼' : '🧴'}</Text>
            <Text style={[styles.formatLabel, format === f && styles.formatLabelSelected]}>
              {f === 'solide' ? 'Solide' : 'Liquide'}
            </Text>
            <Text style={styles.formatDesc}>
              {f === 'solide' ? 'Savon en barre traditionnel' : 'Gel lavant ou shampooing'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {format === 'solide' && (
        <>
          <Text style={styles.subtitle}>Choisis la forme</Text>
          <View style={styles.shapeRow}>
            {SHAPE_OPTIONS_SOLIDE.map(opt => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.shapeChip, shape === opt.value && styles.shapeChipSelected]}
                onPress={() => setShape(opt.value)}
                accessibilityRole="button"
                accessibilityLabel={opt.label}
              >
                <Text style={[styles.shapeLabel, shape === opt.value && styles.shapeLabelSelected]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {canStart && (
        <TouchableOpacity
          style={styles.startBtn}
          onPress={() => onComplete(format!, shape!)}
          accessibilityRole="button"
          accessibilityLabel="Créer mon savon"
        >
          <Text style={styles.startBtnText}>Créer mon savon →</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  content: { padding: 24, paddingTop: 48, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#555', marginBottom: 16, marginTop: 24 },
  formatRow: { flexDirection: 'row', gap: 12 },
  formatCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 20,
    borderWidth: 2, borderColor: '#E0D8D0', alignItems: 'center',
  },
  formatCardSelected: { borderColor: '#8B4513', backgroundColor: '#FDF5EC' },
  formatEmoji: { fontSize: 36, marginBottom: 8 },
  formatLabel: { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A' },
  formatLabelSelected: { color: '#8B4513' },
  formatDesc: { fontSize: 12, color: '#777', textAlign: 'center', marginTop: 4 },
  shapeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  shapeChip: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
    backgroundColor: '#F5F0E8', borderWidth: 1, borderColor: '#E0D8D0',
  },
  shapeChipSelected: { backgroundColor: '#8B4513', borderColor: '#8B4513' },
  shapeLabel: { fontSize: 15, color: '#1A1A1A' },
  shapeLabelSelected: { color: '#fff', fontWeight: 'bold' },
  startBtn: {
    backgroundColor: '#8B4513', borderRadius: 12, padding: 16,
    alignItems: 'center', marginTop: 32,
  },
  startBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
})
