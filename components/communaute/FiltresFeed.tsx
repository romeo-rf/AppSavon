import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'

interface Filtres {
  format: string; body_zone: string; scent_profile: string; target_problem: string
}

interface Props {
  filtres: Filtres
  onChange: (filtres: Filtres) => void
}

const FORMAT_OPTIONS = [{ label: 'Tous', value: '' }, { label: 'Solide', value: 'solide' }, { label: 'Liquide', value: 'liquide' }]
const ZONE_OPTIONS = [{ label: 'Toutes', value: '' }, { label: 'Visage', value: 'visage' }, { label: 'Corps', value: 'corps' }, { label: 'Mains', value: 'mains' }, { label: 'Cheveux', value: 'cheveux' }]
const SCENT_OPTIONS = [{ label: 'Tous', value: '' }, { label: 'Boisé', value: 'boise' }, { label: 'Floral', value: 'floral' }, { label: 'Fruité', value: 'fruite' }, { label: 'Frais', value: 'frais' }, { label: 'Neutre', value: 'neutre' }]
const PROBLEM_OPTIONS = [{ label: 'Tous', value: '' }, { label: 'Eczéma', value: 'eczema' }, { label: 'Acné', value: 'acne' }, { label: 'Rides', value: 'rides' }, { label: 'Pellicules', value: 'pellicules' }]

function FilterRow({ label, options, selected, onSelect }: { label: string; options: { label: string; value: string }[]; selected: string; onSelect: (v: string) => void }) {
  return (
    <View style={styles.filterRow}>
      <Text style={styles.filterLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {options.map(o => (
          <TouchableOpacity
            key={o.value}
            style={[styles.chip, selected === o.value && styles.chipActive]}
            onPress={() => onSelect(o.value)}
            accessibilityRole="button"
            accessibilityLabel={`Filtrer par ${o.label}`}
          >
            <Text style={[styles.chipText, selected === o.value && styles.chipTextActive]}>{o.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  )
}

export function FiltresFeed({ filtres, onChange }: Props) {
  return (
    <View style={styles.container}>
      <FilterRow label="Format" options={FORMAT_OPTIONS} selected={filtres.format} onSelect={v => onChange({ ...filtres, format: v })} />
      <FilterRow label="Zone" options={ZONE_OPTIONS} selected={filtres.body_zone} onSelect={v => onChange({ ...filtres, body_zone: v })} />
      <FilterRow label="Parfum" options={SCENT_OPTIONS} selected={filtres.scent_profile} onSelect={v => onChange({ ...filtres, scent_profile: v })} />
      <FilterRow label="Problème" options={PROBLEM_OPTIONS} selected={filtres.target_problem} onSelect={v => onChange({ ...filtres, target_problem: v })} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#E0D8D0' },
  filterRow: { marginBottom: 4 },
  filterLabel: { fontSize: 11, color: '#888', fontWeight: '600', paddingHorizontal: 16, marginBottom: 4, textTransform: 'uppercase' },
  chips: { paddingHorizontal: 12, gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#E0D8D0', backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#8B4513', borderColor: '#8B4513' },
  chipText: { fontSize: 13, color: '#555' },
  chipTextActive: { color: '#fff' },
})
