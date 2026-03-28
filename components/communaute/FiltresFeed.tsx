import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

interface Filtres {
  format: string
  body_zone: string
  scent_profile: string
  target_problem: string
}

interface Props {
  filtres: Filtres
  onChange: (filtres: Filtres) => void
}

const FORMAT_OPTIONS = [
  { label: 'Tous', value: '' },
  { label: 'Solide', value: 'solide' },
  { label: 'Liquide', value: 'liquide' },
]
const ZONE_OPTIONS = [
  { label: 'Toutes', value: '' },
  { label: 'Visage', value: 'visage' },
  { label: 'Corps', value: 'corps' },
  { label: 'Mains', value: 'mains' },
  { label: 'Cheveux', value: 'cheveux' },
]
const SCENT_OPTIONS = [
  { label: 'Tous', value: '' },
  { label: 'Boisé', value: 'boise' },
  { label: 'Floral', value: 'floral' },
  { label: 'Fruité', value: 'fruite' },
  { label: 'Frais', value: 'frais' },
  { label: 'Neutre', value: 'neutre' },
]
const PROBLEM_OPTIONS = [
  { label: 'Tous', value: '' },
  { label: 'Eczéma', value: 'eczema' },
  { label: 'Acné', value: 'acne' },
  { label: 'Rides', value: 'rides' },
  { label: 'Pellicules', value: 'pellicules' },
]

function FilterRow({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string
  options: { label: string; value: string }[]
  selected: string
  onSelect: (v: string) => void
}) {
  const colors = useColors()

  return (
    <View style={styles.filterRow}>
      <Text style={[styles.filterLabel, { color: colors.textTertiary }]}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {options.map(o => {
          const isActive = selected === o.value
          return (
            <TouchableOpacity
              key={o.value}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive ? colors.filterPillActive : colors.filterPillInactive,
                },
              ]}
              onPress={() => onSelect(o.value)}
              accessibilityRole="button"
              accessibilityLabel={`Filtrer par ${o.label}`}
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color: isActive ? colors.filterPillTextActive : colors.filterPillTextInactive,
                    fontFamily: isActive ? Fonts.bodyBold : Fonts.bodyMedium,
                  },
                ]}
              >
                {o.label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>
    </View>
  )
}

export function FiltresFeed({ filtres, onChange }: Props) {
  const colors = useColors()

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <FilterRow
        label="Format"
        options={FORMAT_OPTIONS}
        selected={filtres.format}
        onSelect={v => onChange({ ...filtres, format: v })}
      />
      <FilterRow
        label="Zone"
        options={ZONE_OPTIONS}
        selected={filtres.body_zone}
        onSelect={v => onChange({ ...filtres, body_zone: v })}
      />
      <FilterRow
        label="Parfum"
        options={SCENT_OPTIONS}
        selected={filtres.scent_profile}
        onSelect={v => onChange({ ...filtres, scent_profile: v })}
      />
      <FilterRow
        label="Problème"
        options={PROBLEM_OPTIONS}
        selected={filtres.target_problem}
        onSelect={v => onChange({ ...filtres, target_problem: v })}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.sm2,
    borderBottomWidth: 1,
    marginHorizontal: Spacing.lg,
    borderRadius: 16,
    marginTop: Spacing.sm,
    paddingHorizontal: 0,
    overflow: 'hidden',
  },
  filterRow: {
    marginBottom: Spacing.sm,
  },
  filterLabel: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: Spacing.md,
    marginBottom: 6,
  },
  chips: {
    paddingHorizontal: Spacing.sm2,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  chip: {
    height: 32,
    paddingHorizontal: Spacing.md,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 12,
    lineHeight: 16,
  },
})
