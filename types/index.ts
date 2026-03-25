export type SkinType = 'seche' | 'grasse' | 'mixte' | 'sensible' | 'normale'
export type Problem = 'eczema' | 'acne' | 'psoriasis' | 'rides' | 'pellicules' | 'aucun'
export type ScentProfile = 'boise' | 'floral' | 'fruite' | 'frais' | 'neutre'
export type SoapShape = 'rectangle' | 'ovale' | 'coeur' | 'etoile' | 'bouteille_pompe'
export type SoapSize = 'S' | 'M' | 'L'
export type SoapMode = 'novice' | 'avance'
export type SoapFormat = 'solide' | 'liquide'
export type BodyZone = 'visage' | 'corps' | 'mains' | 'cheveux'

export interface Ingredient {
  id: string
  name: string
  inci_name: string
  category: 'huile_base' | 'beurre' | 'actif' | 'huile_essentielle' | 'colorant' | 'tensioactif'
  description: string
  good_for: string[]
  avoid_for: string[]
  allergens: string[]
  properties: string[]
  scent_profile: ScentProfile | null
  compatible_formats: SoapFormat[]
  compatible_zones: BodyZone[]
  color_hex: string
  default_pct: number
  min_pct: number
  max_pct: number
}

export interface RecetteIngredient {
  ingredient: Ingredient
  pct: number
}

export interface Recette {
  ingredients: RecetteIngredient[]
  format: SoapFormat
  body_zone: BodyZone
  skin_type: SkinType
  target_problem: Problem
  scent_profile: ScentProfile
  color: string
  shape: SoapShape
  mode: SoapMode
}

export interface Soap {
  id: string
  user_id: string
  name: string
  mode: SoapMode
  format: SoapFormat
  body_zone: BodyZone
  ingredients: RecetteIngredient[]
  color: string
  shape: SoapShape
  scent_profile: ScentProfile
  target_problem: Problem
  image_url: string | null
  is_public: boolean
  forked_from: string | null
  fork_count: number
  likes_count: number
  created_at: string
  profiles?: { username: string; avatar_url: string | null }
}

export interface Profile {
  id: string
  email: string
  username: string
  avatar_url: string | null
  skin_type: SkinType | null
  target_problem: Problem | null
  allergies: string[]
  is_public: boolean
}

export interface Order {
  id: string
  user_id: string
  soap_id: string
  size: SoapSize
  quantity: number
  gift_message: string | null
  address: {
    firstname: string
    lastname: string
    street: string
    zip: string
    city: string
  }
  status: 'confirmed'
  created_at: string
}
