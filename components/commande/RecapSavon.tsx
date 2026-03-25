import { View, Text, StyleSheet } from 'react-native'
import type { Soap } from '@/types'

interface Props { soap: Soap }

export function RecapSavon({ soap }: Props) {
  return (
    <View style={styles.container} accessibilityLabel={`Récapitulatif du savon ${soap.name}`}>
      <View style={[styles.preview, { backgroundColor: soap.color ?? '#F5F0E8' }]} />
      <View style={styles.info}>
        <Text style={styles.name}>{soap.name}</Text>
        <Text style={styles.meta}>{soap.format} · {soap.body_zone}</Text>
        <Text style={styles.ingredients}>{soap.ingredients.length} ingrédients</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#E0D8D0', marginBottom: 16 },
  preview: { width: 60, height: 70, borderRadius: 8, marginRight: 16 },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: 'bold' },
  meta: { color: '#8B4513', fontSize: 13, marginTop: 4 },
  ingredients: { color: '#888', fontSize: 12, marginTop: 2 },
})
