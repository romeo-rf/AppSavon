export type SkinType = 'seche' | 'grasse' | 'mixte' | 'sensible' | 'normale'
export type SkinTypeCheveux = 'sec' | 'gras' | 'sensible' | 'fin' | 'epais' | 'frises' | 'boucles' | 'afro' | 'colores' | 'lisses'
export type Problem =
  | 'eczema' | 'acne' | 'psoriasis' | 'rides' | 'pellicules' | 'aucun'
  | 'taches' | 'secheresse' | 'sensibilite' | 'rougeurs' | 'exces_sebum'
  | 'pores_dilates' | 'points_noirs' | 'teint_terne' | 'cicatrices'
  | 'chute' | 'abimes' | 'anti_jaunissement' | 'volume' | 'frisottis' | 'irritations'
  | 'cheveux_gras' | 'cheveux_secs'
export type ScentProfile = 'boise' | 'floral' | 'fruite' | 'frais' | 'neutre'
export type SoapShape = 'rectangle' | 'ovale' | 'coeur' | 'rond' | 'bouteille_pompe'
export type SoapSize = 'S' | 'M' | 'L'
export type SoapMode = 'novice' | 'avance'
export type SoapFormat = 'solide' | 'liquide'
export type BodyZone = 'visage' | 'corps' | 'mains' | 'cheveux'
export type Texture = 'lisse' | 'exfoliant_leger' | 'exfoliant_fort'
export type Mousse = 'peu_moussant' | 'moussant' | 'tres_moussant'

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
  skin_type: SkinType | SkinTypeCheveux
  target_problem: Problem
  scent_profile: ScentProfile
  color: string
  shape: SoapShape
  mode: SoapMode
  texture: Texture
  mousse: Mousse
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
  texture: Texture | null
  mousse: Mousse | null
  image_url: string | null
  is_public: boolean
  forked_from: string | null
  fork_count: number
  created_at: string
  profiles?: { username: string; avatar_url: string | null }
}

export interface CartItem {
  id: string
  user_id: string
  soap_id: string
  size: SoapSize
  quantity: number
  is_gift: boolean
  gift_message: string | null
  created_at: string
  soap?: Soap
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
  group_id: string
  size: SoapSize
  quantity: number
  gift_message: string | null
  address: {
    street: string
    zip: string
    city: string
  }
  status: 'confirmed'
  created_at: string
  soap?: Soap
}

export interface OrderGroup {
  group_id: string
  created_at: string
  status: string
  address: Order['address']
  items: Order[]
}
