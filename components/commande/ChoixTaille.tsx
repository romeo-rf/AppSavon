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
        {SIZES.map(s => (
          <TouchableOpacity
            key={s.value}
            style={[styles.card, size === s.value && styles.cardActive]}
            onPress={() => onSelect(s.value)}
            accessibilityRole="button"
            accessibilityLabel={`Taille ${s.label}, ${s.desc}, ${s.price} euros`}
          >
            <Text style={[styles.size, size === s.value && styles.sizeActive]}>{s.label}</Text>
            <Text style={[styles.desc, size === s.value && styles.descActive]}>{s.desc}</Text>
            <Text style={[styles.price, size === s.value && styles.priceActive]}>{s.price}€</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  label: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12 },
  card: { flex: 1, borderWidth: 2, borderColor: '#E0D8D0', borderRadius: 12, padding: 16, alignItems: 'center', backgroundColor: '#fff' },
  cardActive: { borderColor: '#8B4513', backgroundColor: '#FDF5EE' },
  size: { fontSize: 22, fontWeight: 'bold', color: '#555' },
  sizeActive: { color: '#8B4513' },
  desc: { color: '#888', fontSize: 12, marginTop: 4 },
  descActive: { color: '#8B4513' },
  price: { fontSize: 16, fontWeight: '600', color: '#555', marginTop: 8 },
  priceActive: { color: '#8B4513' },
})
