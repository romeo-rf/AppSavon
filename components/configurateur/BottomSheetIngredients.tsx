import { useState, useRef, useEffect } from 'react'
import {
  View, Text, TouchableOpacity, FlatList, StyleSheet,
  Animated, Dimensions, TextInput,
} from 'react-native'
import { supabase } from '@/lib/supabase'
import { generateRecette } from '@/lib/scoring'
import { useRecetteStore } from '@/store/useRecetteStore'
import type { Ingredient, SoapFormat, BodyZone, Problem, ScentProfile } from '@/types'

const { height: SCREEN_HEIGHT } = Dimensions.get('window')
const PANEL_HEIGHT = SCREEN_HEIGHT * 0.72

interface MiniAnswers {
  body_zone: BodyZone | null
  problem: Problem | null
  scent: ScentProfile | null
}

interface Props {
  visible: boolean
  format: SoapFormat
  onClose: () => void
}

const ZONE_OPTIONS: { value: BodyZone; label: string }[] = [
  { value: 'visage', label: '👤 Visage' },
  { value: 'corps', label: '🧍 Corps' },
  { value: 'mains', label: '🤲 Mains' },
  { value: 'cheveux', label: '💇 Cheveux' },
]

const PROBLEM_OPTIONS: { value: Problem; label: string }[] = [
  { value: 'aucun', label: '😊 Aucun' },
  { value: 'pellicules', label: '❄️ Pellicules' },
  { value: 'acne', label: '🟠 Acné' },
  { value: 'eczema', label: '🔴 Eczéma' },
  { value: 'psoriasis', label: '🟡 Psoriasis' },
  { value: 'rides', label: '🕰️ Rides' },
]

const SCENT_OPTIONS: { value: ScentProfile; label: string }[] = [
  { value: 'neutre', label: '🌫️ Neutre' },
  { value: 'floral', label: '🌹 Floral' },
  { value: 'boise', label: '🌲 Boisé' },
  { value: 'fruite', label: '🍊 Fruité' },
  { value: 'frais', label: '🌿 Frais' },
]

export function BottomSheetIngredients({ visible, format, onClose }: Props) {
  const slideAnim = useRef(new Animated.Value(PANEL_HEIGHT)).current
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([])
  const [search, setSearch] = useState('')
  const [showSuggest, setShowSuggest] = useState(false)
  const [miniAnswers, setMiniAnswers] = useState<MiniAnswers>({ body_zone: null, problem: null, scent: null })
  const [miniStep, setMiniStep] = useState<'body_zone' | 'problem' | 'scent' | null>(null)
  const { addIngredient, setRecette } = useRecetteStore()
  const timerIdsRef = useRef<ReturnType<typeof setTimeout>[]>([])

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

  const handleSuggestStart = () => {
    setShowSuggest(true)
    setMiniStep('body_zone')
    setMiniAnswers({ body_zone: null, problem: null, scent: null })
  }

  useEffect(() => {
    return () => { timerIdsRef.current.forEach(clearTimeout) }
  }, [])

  const handleMiniAnswer = (field: keyof MiniAnswers, value: string) => {
    const updated = { ...miniAnswers, [field]: value }
    setMiniAnswers(updated)

    if (field === 'body_zone') { setMiniStep('problem'); return }
    if (field === 'problem') { setMiniStep('scent'); return }

    // scent answered — generate and pour
    if (field === 'scent') {
      const currentRecette = useRecetteStore.getState().recette
      if (!currentRecette) return
      const answers = {
        format: currentRecette.format,
        body_zone: updated.body_zone ?? 'corps',
        skin_type: currentRecette.skin_type,
        problem: updated.problem ?? 'aucun',
        scent: value,
        color: currentRecette.color,
        shape: currentRecette.shape as string,
      }
      const generated = generateRecette(answers as any, allIngredients)
      // Update meta fields on recette
      setRecette({
        ...currentRecette,
        body_zone: updated.body_zone ?? 'corps',
        target_problem: (updated.problem ?? 'aucun') as any,
        scent_profile: value as any,
        ingredients: currentRecette.ingredients,
      })
      // Pour ingredients one by one with stagger
      timerIdsRef.current.forEach(clearTimeout)
      timerIdsRef.current = generated.ingredients.map((item, i) =>
        setTimeout(() => addIngredient(item), i * 150)
      )
      setShowSuggest(false)
      setMiniStep(null)
      onClose()
    }
  }

  const filtered = allIngredients.filter(ing => {
    const matchesFormat = !ing.compatible_formats?.length || ing.compatible_formats.includes(format)
    const matchesSearch = ing.name.toLowerCase().includes(search.toLowerCase())
    return matchesFormat && matchesSearch
  })

  return (
    <>
      {visible && (
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
      )}
      <Animated.View style={[styles.panel, { transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.handle} />

        {/* Section Suggère-moi */}
        {!showSuggest ? (
          <TouchableOpacity style={styles.suggestBtn} onPress={handleSuggestStart} accessibilityRole="button">
            <Text style={styles.suggestBtnText}>✨ Suggère-moi des ingrédients</Text>
            <Text style={styles.suggestBtnSub}>3 questions rapides</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.miniQuestionnaire}>
            {miniStep === 'body_zone' && (
              <>
                <Text style={styles.miniQuestion}>Pour quelle zone ?</Text>
                <View style={styles.chipRow}>
                  {ZONE_OPTIONS.map(opt => (
                    <TouchableOpacity
                      key={opt.value}
                      style={styles.chip}
                      onPress={() => handleMiniAnswer('body_zone', opt.value)}
                      accessibilityRole="button"
                    >
                      <Text style={styles.chipText}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
            {miniStep === 'problem' && (
              <>
                <Text style={styles.miniQuestion}>Un problème ciblé ?</Text>
                <View style={styles.chipRow}>
                  {PROBLEM_OPTIONS.map(opt => (
                    <TouchableOpacity
                      key={opt.value}
                      style={styles.chip}
                      onPress={() => handleMiniAnswer('problem', opt.value)}
                      accessibilityRole="button"
                    >
                      <Text style={styles.chipText}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
            {miniStep === 'scent' && (
              <>
                <Text style={styles.miniQuestion}>Quel parfum ?</Text>
                <View style={styles.chipRow}>
                  {SCENT_OPTIONS.map(opt => (
                    <TouchableOpacity
                      key={opt.value}
                      style={styles.chip}
                      onPress={() => handleMiniAnswer('scent', opt.value)}
                      accessibilityRole="button"
                    >
                      <Text style={styles.chipText}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
            <TouchableOpacity onPress={() => { setShowSuggest(false); setMiniStep(null) }}>
              <Text style={styles.cancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.divider} />

        {/* Liste libre */}
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un ingrédient..."
          accessibilityLabel="Rechercher un ingrédient"
        />
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          style={styles.list}
          renderItem={({ item }) => (
            <View style={styles.ingredientRow}>
              <View style={[styles.colorDot, { backgroundColor: item.color_hex }]} />
              <View style={styles.ingredientInfo}>
                <Text style={styles.ingredientName}>{item.name}</Text>
                <Text style={styles.ingredientDesc} numberOfLines={1}>{item.description}</Text>
              </View>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => addIngredient({ ingredient: item, pct: item.default_pct })}
                accessibilityRole="button"
                accessibilityLabel={`Ajouter ${item.name}`}
              >
                <Text style={styles.addBtnText}>+ Ajouter</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </Animated.View>
    </>
  )
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)' },
  panel: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: PANEL_HEIGHT, backgroundColor: '#fff',
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 16, elevation: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.15, shadowRadius: 12,
  },
  handle: { width: 40, height: 4, backgroundColor: '#E0D8D0', borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  suggestBtn: {
    backgroundColor: '#FDF5EC', borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: '#8B4513', alignItems: 'center', marginBottom: 8,
  },
  suggestBtnText: { fontSize: 16, fontWeight: 'bold', color: '#8B4513' },
  suggestBtnSub: { fontSize: 12, color: '#B06030', marginTop: 2 },
  miniQuestionnaire: { marginBottom: 8 },
  miniQuestion: { fontSize: 16, fontWeight: '600', color: '#1A1A1A', marginBottom: 12 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F5F0E8', borderWidth: 1, borderColor: '#E0D8D0' },
  chipText: { fontSize: 14, color: '#1A1A1A' },
  cancelText: { color: '#888', fontSize: 13, marginTop: 4, textAlign: 'center' },
  divider: { height: 1, backgroundColor: '#E0D8D0', marginVertical: 12 },
  searchInput: { borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 10, padding: 10, marginBottom: 8, fontSize: 14 },
  list: { flex: 1 },
  ingredientRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0EDE8' },
  colorDot: { width: 16, height: 16, borderRadius: 8, marginRight: 10 },
  ingredientInfo: { flex: 1 },
  ingredientName: { fontSize: 14, fontWeight: '600', color: '#1A1A1A' },
  ingredientDesc: { fontSize: 12, color: '#777', marginTop: 1 },
  addBtn: { backgroundColor: '#8B4513', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
})
