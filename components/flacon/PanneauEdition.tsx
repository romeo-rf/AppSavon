import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import Slider from '@react-native-community/slider'
import { useRecetteStore } from '@/store/useRecetteStore'
import type { RecetteIngredient, Recette } from '@/types'

interface Props {
  item: RecetteIngredient
  recette: Recette
  onClose: () => void
  onRemove?: () => void
}

export function PanneauEdition({ item, recette, onClose, onRemove }: Props) {
  const { updateIngredientPct } = useRecetteStore()
  const { ingredient, pct } = item

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <View style={[styles.colorDot, { backgroundColor: ingredient.color_hex }]} />
        <Text style={styles.name}>{ingredient.name}</Text>
        <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel="Fermer">
          <Text style={styles.close}>✕</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.description}>{ingredient.description}</Text>
      <Text style={styles.pctLabel}>Proportion : {pct.toFixed(1)}%</Text>
      <Slider
        style={{ width: '100%', height: 40 }}
        minimumValue={ingredient.min_pct}
        maximumValue={ingredient.max_pct}
        value={pct}
        onValueChange={(v) => updateIngredientPct(ingredient.id, Math.round(v * 10) / 10)}
        minimumTrackTintColor="#8B4513"
        maximumTrackTintColor="#E0D8D0"
        accessibilityLabel={`Ajuster la proportion de ${ingredient.name}`}
      />
      <View style={styles.row}>
        <Text style={styles.minMax}>{ingredient.min_pct}%</Text>
        <Text style={styles.minMax}>{ingredient.max_pct}%</Text>
      </View>
      {ingredient.allergens.length > 0 && (
        <View style={styles.allergenBox}>
          <Text style={styles.allergenTitle}>⚠️ Allergènes</Text>
          <Text style={styles.allergenList}>{ingredient.allergens.join(', ')}</Text>
        </View>
      )}
      {onRemove && (
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={() => { onRemove(); onClose() }}
          accessibilityRole="button"
          accessibilityLabel={`Retirer ${ingredient.name}`}
        >
          <Text style={styles.removeBtnText}>🗑 Retirer cet ingrédient</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  panel: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  colorDot: { width: 20, height: 20, borderRadius: 10, marginRight: 10 },
  name: { fontSize: 18, fontWeight: 'bold', flex: 1 },
  close: { fontSize: 20, color: '#888', padding: 4 },
  description: { color: '#555', marginBottom: 16, lineHeight: 20 },
  pctLabel: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  minMax: { color: '#888', fontSize: 12 },
  allergenBox: { backgroundColor: '#FFF3CD', borderRadius: 8, padding: 10, marginTop: 12 },
  allergenTitle: { fontWeight: '600', marginBottom: 4 },
  allergenList: { color: '#555', fontSize: 13 },
  removeBtn: { marginTop: 16, borderWidth: 1, borderColor: '#C0392B', borderRadius: 10, padding: 12, alignItems: 'center' },
  removeBtnText: { color: '#C0392B', fontWeight: '600', fontSize: 14 },
})
