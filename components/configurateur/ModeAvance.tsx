import { useState, useEffect } from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import Slider from '@react-native-community/slider'
import { supabase } from '@/lib/supabase'
import { detecterAllergenes } from '@/lib/allergenes'
import { AlerteAllergene } from '@/components/flacon/AlerteAllergene'
import { useAuthStore } from '@/store/useAuthStore'
import type { Ingredient, RecetteIngredient, SoapFormat, BodyZone } from '@/types'

interface Props {
  format: SoapFormat
  body_zone: BodyZone
  onComplete: (ingredients: RecetteIngredient[]) => void
}

export function ModeAvance({ format, body_zone, onComplete }: Props) {
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([])
  const [selected, setSelected] = useState<RecetteIngredient[]>([])
  const [loading, setLoading] = useState(true)
  const { profile } = useAuthStore()

  useEffect(() => {
    supabase.from('ingredients').select('*').then(({ data }) => {
      setAllIngredients(data ?? [])
      setLoading(false)
    })
  }, [])

  const total = Math.round(selected.reduce((sum, i) => sum + i.pct, 0) * 10) / 10
  const allergenResult = detecterAllergenes(selected, profile?.allergies ?? [])

  const addIngredient = (ing: Ingredient) => {
    if (selected.find(s => s.ingredient.id === ing.id)) return
    setSelected(prev => [...prev, { ingredient: ing, pct: ing.default_pct }])
  }

  const removeIngredient = (id: string) => {
    setSelected(prev => prev.filter(i => i.ingredient.id !== id))
  }

  const updatePct = (id: string, pct: number) => {
    setSelected(prev => prev.map(i => i.ingredient.id === id ? { ...i, pct: Math.round(pct * 10) / 10 } : i))
  }

  const totalColor = total < 95 ? '#E67E22' : total > 105 ? '#C0392B' : '#27AE60'
  const canContinue = Math.abs(total - 100) <= 5 && selected.length > 0

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color="#8B4513" accessibilityLabel="Chargement des ingrédients" />

  const available = allIngredients.filter(ing => {
    if (selected.find(s => s.ingredient.id === ing.id)) return false
    if (ing.compatible_formats?.length && !ing.compatible_formats.includes(format)) return false
    if (ing.compatible_zones?.length && !ing.compatible_zones.includes(body_zone)) return false
    return true
  })

  return (
    <View style={styles.container}>
      <AlerteAllergene allergenes={allergenResult.allergenesDangereux} />

      <View style={[styles.totalRow, { borderColor: totalColor }]}>
        <Text style={[styles.totalText, { color: totalColor }]}>
          Total : {total}%
          {total < 95 ? ' (incomplet)' : total > 105 ? ' (trop élevé)' : ' ✓'}
        </Text>
      </View>

      {selected.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Vos ingrédients</Text>
          {selected.map(item => (
            <View key={item.ingredient.id} style={styles.selectedItem}>
              <View style={styles.selectedHeader}>
                <View style={[styles.dot, { backgroundColor: item.ingredient.color_hex }]} />
                <Text style={styles.ingName}>{item.ingredient.name}</Text>
                <Text style={styles.pct}>{item.pct}%</Text>
                <TouchableOpacity onPress={() => removeIngredient(item.ingredient.id)} accessibilityRole="button" accessibilityLabel={`Retirer ${item.ingredient.name}`}>
                  <Text style={styles.remove}>✕</Text>
                </TouchableOpacity>
              </View>
              <Slider
                style={{ width: '100%' }}
                minimumValue={item.ingredient.min_pct}
                maximumValue={item.ingredient.max_pct}
                value={item.pct}
                onValueChange={(v) => updatePct(item.ingredient.id, v)}
                minimumTrackTintColor="#8B4513"
                maximumTrackTintColor="#E0D8D0"
                accessibilityLabel={`Proportion de ${item.ingredient.name}`}
              />
            </View>
          ))}
        </>
      )}

      <Text style={styles.sectionTitle}>Ajouter un ingrédient</Text>
      <FlatList
        data={available}
        keyExtractor={i => i.id}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.addItem}
            onPress={() => addIngredient(item)}
            accessibilityRole="button"
            accessibilityLabel={`Ajouter ${item.name}. ${item.description}`}
          >
            <View style={[styles.dot, { backgroundColor: item.color_hex }]} />
            <View style={styles.addItemInfo}>
              <Text style={styles.addItemName}>{item.name}</Text>
              <Text style={styles.addItemDesc}>{item.description}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={[styles.continueBtn, !canContinue && styles.continueBtnDisabled]}
        onPress={() => canContinue && onComplete(selected)}
        disabled={!canContinue}
        accessibilityRole="button"
        accessibilityLabel="Voir mon savon"
        accessibilityState={{ disabled: !canContinue }}
      >
        <Text style={styles.continueBtnText}>Voir mon savon →</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#FAFAF8' },
  totalRow: { borderWidth: 2, borderRadius: 12, padding: 12, marginBottom: 16, alignItems: 'center' },
  totalText: { fontSize: 18, fontWeight: 'bold' },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginVertical: 12, color: '#1A1A1A' },
  selectedItem: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#E0D8D0' },
  selectedHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  dot: { width: 14, height: 14, borderRadius: 7, marginRight: 8 },
  ingName: { flex: 1, fontSize: 15, fontWeight: '600' },
  pct: { fontSize: 14, color: '#8B4513', marginRight: 8 },
  remove: { color: '#888', fontSize: 18 },
  addItem: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#fff', borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: '#E0D8D0' },
  addItemInfo: { flex: 1 },
  addItemName: { fontSize: 15, fontWeight: '600' },
  addItemDesc: { fontSize: 12, color: '#777', marginTop: 2 },
  continueBtn: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 16, marginBottom: 24 },
  continueBtnDisabled: { opacity: 0.4 },
  continueBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
})
