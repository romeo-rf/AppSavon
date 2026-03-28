import { View, Text, StyleSheet } from 'react-native'
import type { SoapSize } from '@/types'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { Chip } from '@/components/ui/Chip'

interface Props { size: SoapSize; onSelect: (s: SoapSize) => void }

const SIZES: { value: SoapSize; label: string; desc: string; price: number }[] = [
  { value: 'S', label: 'S', desc: '100g', price: 8 },
  { value: 'M', label: 'M', desc: '200g', price: 12 },
  { value: 'L', label: 'L', desc: '400g', price: 16 },
]

export function ChoixTaille({ size, onSelect }: Props) {
  const colors = useColors()
  return (
    <View>
      <Text style={[styles.label, { color: colors.text }]}>Choisissez la taille</Text>
      <View style={styles.row}>
        {SIZES.map(s => {
          const isActive = size === s.value
          return (
            <Chip
              key={s.value}
              label={`${s.label} · ${s.desc} · ${s.price} €`}
              selected={isActive}
              onPress={() => onSelect(s.value)}
              accessibilityLabel={`Taille ${s.label}, ${s.desc}, ${s.price} euros`}
              style={styles.chip}
            />
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  label: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    marginBottom: Spacing.sm2,
  },
  row: { flexDirection: 'row', gap: Spacing.sm2 },
  chip: {
    flex: 1,
    alignSelf: 'auto',
  },
})
