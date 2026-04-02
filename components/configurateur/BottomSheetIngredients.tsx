import { useState, useRef, useEffect, useMemo } from 'react'
import {
  View, Text, TouchableOpacity, FlatList, StyleSheet,
  Animated, Dimensions, ScrollView
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { useRecetteStore } from '@/store/useRecetteStore'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { Ingredient, SoapFormat } from '@/types'

const { height: SCREEN_HEIGHT } = Dimensions.get('window')
const PANEL_HEIGHT = SCREEN_HEIGHT * 0.72

interface Props {
  visible: boolean
  format: SoapFormat
  onClose: () => void
}

export function BottomSheetIngredients({ visible, format, onClose }: Props) {
  const colors = useColors()
  const slideAnim = useRef(new Animated.Value(PANEL_HEIGHT)).current
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('toutes')
  const { addIngredient } = useRecetteStore()

  useEffect(() => {
    const anim = Animated.timing(slideAnim, {
      toValue: visible ? 0 : PANEL_HEIGHT,
      duration: 300,
      useNativeDriver: true,
    })
    anim.start()
    return () => anim.stop()
  }, [visible])

  useEffect(() => {
    if (!visible || allIngredients.length > 0) return
    let isMounted = true
    supabase.from('ingredients').select('*').then(({ data, error }) => {
      if (!isMounted) return
      if (error) { console.error('Failed to load ingredients:', error); return }
      if (data) setAllIngredients(data as Ingredient[])
    })
    return () => { isMounted = false }
  }, [visible])

  const categories = useMemo(() => {
    const cats = new Set(allIngredients.map(i => i.category))
    return ['toutes', ...Array.from(cats)]
  }, [allIngredients])

  const filtered = useMemo(() => {
    return allIngredients.filter(ing => {
      const matchesFormat = !ing.compatible_formats?.length || ing.compatible_formats.includes(format)
      const matchesCategory = selectedCategory === 'toutes' || ing.category === selectedCategory
      return matchesFormat && matchesCategory
    })
  }, [allIngredients, format, selectedCategory])

  const handleAdd = (item: Ingredient) => {
    addIngredient({ ingredient: item, pct: item.default_pct })
    onClose()
  }

  return (
    <>
      {visible && (
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
      )}
      <Animated.View style={[styles.panel, { backgroundColor: colors.surface, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Ajouter un ingrédient</Text>
          <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.background }]}>
            <Ionicons name="close" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Filtres de catégories */}
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {categories.map(cat => {
              const isActive = selectedCategory === cat
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.filterChip,
                    { 
                      backgroundColor: isActive ? colors.primary : colors.background,
                      borderColor: isActive ? colors.primary : colors.border
                    }
                  ]}
                  onPress={() => setSelectedCategory(cat)}
                  accessibilityRole="button"
                >
                  <Text style={[
                    styles.filterText,
                    { color: isActive ? '#fff' : colors.textSecondary }
                  ]}>
                    {cat.replace('_', ' ')}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </ScrollView>
        </View>

        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={[styles.ingredientRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.colorDot, { backgroundColor: item.color_hex }]} />
              <View style={styles.ingredientInfo}>
                <Text style={[styles.ingredientName, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.ingredientDesc, { color: colors.textTertiary }]} numberOfLines={2}>
                  {item.description}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: colors.primary + '15' }]}
                onPress={() => handleAdd(item)}
                accessibilityRole="button"
                accessibilityLabel={`Ajouter ${item.name}`}
              >
                <Ionicons name="add" size={16} color={colors.primary} />
                <Text style={[styles.addBtnText, { color: colors.primary }]}>Ajouter</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              Aucun ingrédient trouvé pour cette catégorie.
            </Text>
          }
        />
      </Animated.View>
    </>
  )
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  panel: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: PANEL_HEIGHT,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    elevation: 20, shadowColor: '#000', shadowOffset: { width: 0, height: -6 }, shadowOpacity: 0.15, shadowRadius: 16,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingBottom: 16 },
  title: { fontSize: 20, fontFamily: Fonts.heading },
  closeBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  
  filterContainer: { marginBottom: 12 },
  filterScroll: { paddingHorizontal: 24, gap: 10 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 13, fontFamily: Fonts.bodySemiBold, textTransform: 'capitalize' },
  
  list: { flex: 1 },
  listContent: { paddingHorizontal: 24, paddingBottom: 40 },
  ingredientRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1 },
  colorDot: { width: 20, height: 20, borderRadius: 10, marginRight: 14, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 1 },
  ingredientInfo: { flex: 1, paddingRight: 12 },
  ingredientName: { fontSize: 16, fontFamily: Fonts.bodySemiBold, marginBottom: 2 },
  ingredientDesc: { fontSize: 13, fontFamily: Fonts.bodyMedium, lineHeight: 18 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  addBtnText: { fontSize: 14, fontFamily: Fonts.bodySemiBold },
  emptyText: { textAlign: 'center', marginTop: 40, fontSize: 14, fontFamily: Fonts.bodyMedium },
})
