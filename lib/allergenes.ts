import type { RecetteIngredient } from '@/types'

interface AllergeneResult {
  allergenesDansRecette: string[]
  allergenesDangereux: string[]
}

export function detecterAllergenes(
  ingredients: RecetteIngredient[],
  allergiesUtilisateur: string[]
): AllergeneResult {
  const allergenesDansRecette = [...new Set(
    ingredients.flatMap(i => i.ingredient.allergens)
  )]
  const allergenesDangereux = allergenesDansRecette.filter(a =>
    allergiesUtilisateur.includes(a)
  )
  return { allergenesDansRecette, allergenesDangereux }
}
