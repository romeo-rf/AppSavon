import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import Slider from '@react-native-community/slider'
import { Ionicons } from '@expo/vector-icons'
import { useRecetteStore } from '@/store/useRecetteStore'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { RecetteIngredient, Recette, Ingredient } from '@/types'

interface Props {
  item: RecetteIngredient
  recette: Recette
  allIngredients?: Ingredient[]
  onClose: () => void
  onRemove?: () => void
}

export function PanneauEdition({ item, allIngredients, onClose, onRemove }: Props) {
  const colors = useColors()
  const { replaceIngredient } = useRecetteStore()
  const { ingredient, pct } = item

  const alternatives = (allIngredients || []).filter(
    (i) => i.category === ingredient.category && i.id !== ingredient.id
  )

  return (
    <View style={[styles.panel, { backgroundColor: colors.surface }]}>
      <View style={[styles.handle, { backgroundColor: colors.border }]} />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <View style={[styles.colorDot, { backgroundColor: ingredient.color_hex, shadowColor: ingredient.color_hex }]} />
            <Text style={[styles.name, { color: colors.text }]}>{ingredient.name}</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.background }]} accessibilityRole="button">
            <Ionicons name="close" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: colors.primary + '15' }]}>
            <Text style={[styles.badgeText, { color: colors.primary }]}>{ingredient.category.replace('_', ' ')}</Text>
          </View>
          {ingredient.properties?.slice(0, 2).map((prop, idx) => (
            <View key={idx} style={[styles.badge, { backgroundColor: colors.background }]}>
              <Text style={[styles.badgeText, { color: colors.textSecondary }]}>{prop}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.description, { color: colors.textSecondary }]}>{ingredient.description}</Text>

        {alternatives.length > 0 && (
          <View style={styles.altSection}>
            <Text style={[styles.altTitle, { color: colors.text }]}>Alternatives similaires</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.altScroll}>
              {alternatives.map(alt => (
                <TouchableOpacity
                  key={alt.id}
                  style={[styles.altCard, { backgroundColor: colors.background, borderColor: colors.border }]}
                  onPress={() => {
                    replaceIngredient(ingredient.id, { ingredient: alt, pct })
                    onClose()
                  }}
                  accessibilityRole="button"
                >
                  <View style={[styles.altDot, { backgroundColor: alt.color_hex }]} />
                  <Text style={[styles.altName, { color: colors.text }]} numberOfLines={1}>{alt.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {ingredient.allergens && ingredient.allergens.length > 0 && (
          <View style={[styles.allergenBox, { backgroundColor: colors.danger + '15', borderColor: colors.danger + '30' }]}>
            <View style={styles.allergenHeader}>
              <Ionicons name="warning" size={16} color={colors.danger} />
              <Text style={[styles.allergenTitle, { color: colors.danger }]}>Allergènes</Text>
            </View>
            <Text style={[styles.allergenList, { color: colors.danger }]}>{ingredient.allergens.join(' • ')}</Text>
          </View>
        )}

        {onRemove && (
          <TouchableOpacity
            style={[styles.removeBtn, { backgroundColor: colors.danger + '10' }]}
            onPress={() => { onRemove(); onClose() }}
            accessibilityRole="button"
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={[styles.removeBtnText, { color: colors.danger }]}>Retirer cet ingrédient</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  panel: { borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '85%', elevation: 16, shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.12, shadowRadius: 12 },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: 'center', marginTop: 12, marginBottom: 16 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40, flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, justifyContent: 'space-between' },
  colorDot: { width: 24, height: 24, borderRadius: 12, marginRight: 12, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 2 },
  name: { fontSize: 22, fontFamily: Fonts.heading, paddingBottom: 2 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  badgeText: { fontSize: 12, fontFamily: Fonts.bodySemiBold, textTransform: 'capitalize' },
  description: { fontSize: 15, fontFamily: Fonts.bodyMedium, lineHeight: 22, marginBottom: 24 },
  altSection: { marginBottom: 24 },
  altTitle: { fontSize: 14, fontFamily: Fonts.bodySemiBold, marginBottom: 12 },
  altScroll: { gap: 12, paddingRight: 24 },
  altCard: { flexDirection: 'row', alignItems: 'center', padding: 10, paddingRight: 16, borderRadius: 12, borderWidth: 1, gap: 8 },
  altDot: { width: 14, height: 14, borderRadius: 7 },
  altName: { fontSize: 13, fontFamily: Fonts.bodyMedium, maxWidth: 140 },
  allergenBox: { borderRadius: 12, padding: 16, marginBottom: 24, borderWidth: 1 },
  allergenHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  allergenTitle: { fontSize: 14, fontFamily: Fonts.bodySemiBold },
  allergenList: { fontSize: 13, fontFamily: Fonts.bodyMedium, lineHeight: 18, marginLeft: 22 },
  removeBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, paddingVertical: 14 },
  removeBtnText: { fontSize: 15, fontFamily: Fonts.bodySemiBold },
})
