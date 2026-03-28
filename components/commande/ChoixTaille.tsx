import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import type { SoapSize } from '@/types'

interface Props { size: SoapSize; onSelect: (s: SoapSize) => void }

const SIZES: { value: SoapSize; label: string; desc: string; price: number }[] = [
  { value: 'S', label: 'S', desc: '100g', price: 8 },
  { value: 'M', label: 'M', desc: '200g', price: 12 },
  { value: 'L', label: 'L', desc: '400g', price: 16 },
]

export function ChoixTaille({ size, onSelect }: Props) {
  return (
    <View>
      <Text style={styles.label}>Choisissez la taille</Text>
      <View style={styles.row}>
        {SIZES.map(s => {
          const isActive = size === s.value
          return (
            <TouchableOpacity
              key={s.value}
              style={[
                styles.pill,
                isActive ? styles.pillActive : styles.pillInactive,
              ]}
              onPress={() => onSelect(s.value)}
              accessibilityRole="button"
              accessibilityLabel={`Taille ${s.label}, ${s.desc}, ${s.price} euros`}
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[
                styles.pillSize,
                isActive ? styles.pillTextActive : styles.pillTextInactive,
              ]}>
                {s.label}
              </Text>
              <Text style={[
                styles.pillDesc,
                isActive ? styles.pillTextActive : styles.pillDescInactive,
              ]}>
                {s.desc}
              </Text>
              <Text style={[
                styles.pillPrice,
                isActive ? styles.pillTextActive : styles.pillPriceInactive,
              ]}>
                {s.price} €
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  label: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 16,
    marginBottom: 12,
    color: '#1a1c1b',
  },
  row: { flexDirection: 'row', gap: 12 },

  // Pill base
  pill: {
    flex: 1,
    borderRadius: 9999,
    paddingHorizontal: 20,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  pillActive: {
    backgroundColor: '#6c2f00',
  },
  pillInactive: {
    backgroundColor: '#e7e2da',
  },

  // Textes
  pillSize: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
  },
  pillDesc: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 11,
  },
  pillPrice: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    marginTop: 2,
  },

  // Couleurs actif / inactif
  pillTextActive: {
    color: '#ffffff',
  },
  pillTextInactive: {
    color: '#494741',
  },
  pillDescInactive: {
    color: '#877369',
  },
  pillPriceInactive: {
    color: '#494741',
  },
})
