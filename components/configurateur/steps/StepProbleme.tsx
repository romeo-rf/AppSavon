import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { useColors } from '@/constants/colors'
import type { BodyZone, Problem } from '@/types'

interface Props { zone: BodyZone; onSelect: (problem: Problem) => void }

const OPTIONS: Record<BodyZone, { value: Problem; label: string; emoji: string }[]> = {
  visage: [
    { value: 'acne', label: 'Acné', emoji: '🟠' },
    { value: 'rides', label: 'Rides', emoji: '🕰️' },
    { value: 'taches', label: 'Taches', emoji: '🔵' },
    { value: 'secheresse', label: 'Sécheresse', emoji: '🏜️' },
    { value: 'sensibilite', label: 'Sensibilité', emoji: '🌸' },
    { value: 'aucun', label: 'Aucun', emoji: '😊' },
  ],
  corps: [
    { value: 'secheresse', label: 'Sécheresse', emoji: '🏜️' },
    { value: 'eczema', label: 'Eczéma', emoji: '🔴' },
    { value: 'psoriasis', label: 'Psoriasis', emoji: '🟡' },
    { value: 'aucun', label: 'Aucun', emoji: '😊' },
  ],
  mains: [
    { value: 'secheresse', label: 'Sécheresse', emoji: '🏜️' },
    { value: 'irritations', label: 'Irritations', emoji: '🔴' },
    { value: 'aucun', label: 'Aucun', emoji: '😊' },
  ],
  cheveux: [
    { value: 'pellicules', label: 'Pellicules', emoji: '❄️' },
    { value: 'chute', label: 'Chute', emoji: '🍂' },
    { value: 'cheveux_gras', label: 'Cheveux gras', emoji: '💧' },
    { value: 'cheveux_secs', label: 'Cheveux secs', emoji: '🏜️' },
    { value: 'aucun', label: 'Aucun', emoji: '😊' },
  ],
}

export function StepProbleme({ zone, onSelect }: Props) {
  const colors = useColors()
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={[styles.question, { color: colors.text }]}>Un problème ciblé ?</Text>
      {OPTIONS[zone].map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => onSelect(opt.value)}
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
