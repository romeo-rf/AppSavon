import { create } from 'zustand'
import type { Recette, RecetteIngredient, SoapFormat, SoapShape } from '@/types'

interface RecetteState {
  recette: Recette | null
  setRecette: (recette: Recette) => void
  initRecette: (format: SoapFormat, shape: SoapShape) => void
  addIngredient: (item: RecetteIngredient) => void
  removeIngredient: (ingredientId: string) => void
  updateIngredientPct: (ingredientId: string, pct: number) => void
  replaceIngredient: (oldId: string, newIngredient: RecetteIngredient) => void
  reset: () => void
}

function normalize(ingredients: RecetteIngredient[]): RecetteIngredient[] {
  if (ingredients.length === 0) return []
  const total = ingredients.reduce((sum, i) => sum + i.pct, 0)
  const normalized = ingredients.map(i => ({
    ...i,
    pct: Math.round((i.pct / total) * 100 * 10) / 10,
  }))
  const currentTotal = normalized.reduce((sum, i) => sum + i.pct, 0)
  const diff = Math.round((100 - currentTotal) * 10) / 10
  normalized[0] = { ...normalized[0], pct: Math.round((normalized[0].pct + diff) * 10) / 10 }
  return normalized
}

export const useRecetteStore = create<RecetteState>((set, get) => ({
  recette: null,

  setRecette: (recette) => set({ recette }),

  initRecette: (format, shape) => set({
    recette: {
      ingredients: [],
      format,
      body_zone: 'corps',
      skin_type: 'normale',
      target_problem: 'aucun',
      scent_profile: 'neutre',
      color: '#F5F0E8',
      shape,
      mode: 'novice',
    },
  }),

  addIngredient: (item) => {
    const recette = get().recette
    if (!recette) return
    if (recette.ingredients.find(i => i.ingredient.id === item.ingredient.id)) return
    set({ recette: { ...recette, ingredients: normalize([...recette.ingredients, item]) } })
  },

  removeIngredient: (ingredientId) => {
    const recette = get().recette
    if (!recette) return
    const remaining = recette.ingredients.filter(i => i.ingredient.id !== ingredientId)
    set({ recette: { ...recette, ingredients: remaining.length > 0 ? normalize(remaining) : [] } })
  },

  updateIngredientPct: (ingredientId, pct) => {
    const recette = get().recette
    if (!recette) return
    const oldItem = recette.ingredients.find(i => i.ingredient.id === ingredientId)
    if (!oldItem) return
    const diff = pct - oldItem.pct
    const others = recette.ingredients.filter(i => i.ingredient.id !== ingredientId)
    const othersTotal = others.reduce((sum, i) => sum + i.pct, 0)
    const updated = recette.ingredients.map(item => {
      if (item.ingredient.id === ingredientId) return { ...item, pct }
      if (othersTotal === 0) return item
      return { ...item, pct: Math.max(item.ingredient.min_pct, item.pct - (diff * item.pct / othersTotal)) }
    })
    set({ recette: { ...recette, ingredients: updated } })
  },

  replaceIngredient: (oldId, newIngredient) => {
    const recette = get().recette
    if (!recette) return
    const updated = recette.ingredients.map(item =>
      item.ingredient.id === oldId ? newIngredient : item
    )
    set({ recette: { ...recette, ingredients: updated } })
  },

  reset: () => set({ recette: null }),
}))
