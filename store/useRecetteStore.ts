import { create } from 'zustand'
import type { Recette, RecetteIngredient } from '@/types'

interface RecetteState {
  recette: Recette | null
  setRecette: (recette: Recette) => void
  updateIngredientPct: (ingredientId: string, pct: number) => void
  replaceIngredient: (oldId: string, newIngredient: RecetteIngredient) => void
  reset: () => void
}

export const useRecetteStore = create<RecetteState>((set, get) => ({
  recette: null,
  setRecette: (recette) => set({ recette }),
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
