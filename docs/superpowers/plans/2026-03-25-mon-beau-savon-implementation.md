# Mon Beau Savon — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construire l'app mobile "Mon Beau Savon" — configurateur de savon personnalisé avec visualisation flacon SVG, communauté et commande freemium.

**Architecture:** Expo Router pour la navigation par fichiers, Zustand pour l'état global (recette en cours, auth, commande), Supabase pour la base de données + auth + storage. La logique de scoring (recommandation ingrédients) tourne côté client en pur JS à partir des données Supabase.

**Tech Stack:** React Native (Expo SDK 51+), Expo Router, Supabase JS v2, react-native-svg, Zustand, TypeScript

---

## Structure des fichiers

```
AppSavon/
├── app/
│   ├── _layout.tsx                    # Root layout + auth provider
│   ├── (tabs)/
│   │   ├── _layout.tsx                # Tab bar navigation
│   │   ├── index.tsx                  # Onglet Accueil (Feed)
│   │   ├── creer.tsx                  # Onglet Créer (Configurateur)
│   │   ├── commander.tsx              # Onglet Commander
│   │   └── profil.tsx                 # Onglet Profil
│   ├── auth/
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── onboarding-allergies.tsx
│   ├── savon/
│   │   └── [id].tsx                   # Fiche détail savon
│   └── commande-success.tsx           # Écran confirmation commande
│
├── components/
│   ├── flacon/
│   │   ├── Flacon.tsx                 # Conteneur SVG principal
│   │   ├── CoucheIngredient.tsx       # Couche SVG d'un ingrédient
│   │   └── PanneauEdition.tsx         # Panneau slide-up modification
│   ├── configurateur/
│   │   ├── Questionnaire.tsx          # Stepper mode novice
│   │   ├── ModeAvance.tsx             # Sélection libre ingrédients
│   │   └── AlerteAllergene.tsx        # Bandeau alerte
│   ├── communaute/
│   │   ├── SavonCard.tsx              # Carte feed
│   │   ├── FiltresFeed.tsx            # Panneau filtres
│   │   └── ProfilHeader.tsx           # En-tête profil public
│   ├── commande/
│   │   ├── RecapSavon.tsx             # Récapitulatif recette
│   │   ├── ChoixTaille.tsx            # Sélecteur S/M/L
│   │   └── FormulaireAdresse.tsx      # Formulaire livraison
│   └── ui/
│       ├── Toast.tsx                  # Feedback utilisateur
│       ├── AuthGate.tsx               # HOC gate login
│       └── LoadingScreen.tsx
│
├── lib/
│   ├── supabase.ts                    # Client Supabase
│   ├── scoring.ts                     # Algorithme recommandation recette
│   └── allergenes.ts                  # Détection allergènes
│
├── store/
│   ├── useRecetteStore.ts             # Recette en cours + flacon
│   ├── useAuthStore.ts                # Session utilisateur
│   └── useCommandeStore.ts            # Panier commande
│
├── types/
│   └── index.ts                       # Types TypeScript globaux
│
└── supabase/
    └── migrations/
        ├── 001_schema.sql             # Tables + index
        └── 002_seed_ingredients.sql   # 28 ingrédients + colorants
```

---

## Task 1 : Setup projet Expo + dépendances

**Files:**
- Create: `package.json` (via CLI)
- Create: `app.json`
- Create: `lib/supabase.ts`
- Create: `types/index.ts`

- [ ] **Initialiser le projet Expo**
```bash
npx create-expo-app@latest AppSavon --template blank-typescript
cd AppSavon
```

- [ ] **Installer les dépendances**
```bash
npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar
npx expo install @supabase/supabase-js @react-native-async-storage/async-storage
npx expo install react-native-svg
npx expo install zustand
npx expo install expo-image-picker expo-media-library
npx expo install react-native-view-shot
```

- [ ] **Configurer app.json pour Expo Router**
```json
{
  "expo": {
    "name": "Mon Beau Savon",
    "slug": "mon-beau-savon",
    "scheme": "monbeausavon",
    "version": "1.0.0",
    "platforms": ["ios", "android"],
    "experiments": { "typedRoutes": true }
  }
}
```

- [ ] **Créer lib/supabase.ts**
```typescript
import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})
```

- [ ] **Créer .env.local**
```
EXPO_PUBLIC_SUPABASE_URL=<url depuis Supabase dashboard>
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key depuis Supabase dashboard>
```

- [ ] **Créer types/index.ts**
```typescript
export type SkinType = 'seche' | 'grasse' | 'mixte' | 'sensible' | 'normale'
export type Problem = 'eczema' | 'acne' | 'psoriasis' | 'rides' | 'aucun'
export type ScentProfile = 'boise' | 'floral' | 'fruite' | 'frais' | 'neutre'
// Note: 'frais' est un profil valide mappé à HE Menthe poivrée et HE Tea Tree
export type SoapShape = 'rectangle' | 'ovale' | 'coeur' | 'etoile'
export type SoapSize = 'S' | 'M' | 'L'
export type SoapMode = 'novice' | 'avance'

export interface Ingredient {
  id: string
  name: string
  inci_name: string
  category: 'huile_base' | 'beurre' | 'actif' | 'huile_essentielle' | 'colorant'
  description: string
  good_for: string[]
  avoid_for: string[]
  allergens: string[]
  properties: string[]
  scent_profile: ScentProfile | null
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
```

- [ ] **Commit**
```bash
git add .
git commit -m "feat: setup Expo project with Supabase and TypeScript types"
```

---

## Task 2 : Base de données Supabase

**Files:**
- Create: `supabase/migrations/001_schema.sql`
- Create: `supabase/migrations/002_seed_ingredients.sql`

- [ ] **Créer 001_schema.sql**
```sql
-- Users profile (extension de auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  avatar_url text,
  skin_type text,
  target_problem text,
  allergies text[] default '{}',
  is_public boolean default true,
  created_at timestamptz default now()
);
alter table profiles enable row level security;
create policy "Public profiles are viewable" on profiles for select using (is_public = true);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Trigger : créer profil à l'inscription
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, username)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$ language plpgsql security definer;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Ingredients
create table ingredients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  inci_name text not null,
  category text not null,
  description text,
  good_for text[] default '{}',
  avoid_for text[] default '{}',
  allergens text[] default '{}',
  properties text[] default '{}',
  scent_profile text,
  color_hex text not null default '#CCCCCC',
  default_pct numeric not null,
  min_pct numeric not null,
  max_pct numeric not null
);

-- Soaps
create table soaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  name text not null,
  mode text not null default 'novice',
  ingredients jsonb not null default '[]',
  color text,
  shape text,
  scent_profile text,
  target_problem text,
  image_url text,
  is_public boolean default false,
  forked_from uuid references soaps(id),
  fork_count integer default 0,
  likes_count integer default 0,
  created_at timestamptz default now()
);
alter table soaps enable row level security;
create policy "Public soaps viewable" on soaps for select using (is_public = true or auth.uid() = user_id);
create policy "Users manage own soaps" on soaps for all using (auth.uid() = user_id);
create index soaps_scent_profile_idx on soaps(scent_profile);
create index soaps_target_problem_idx on soaps(target_problem);
create index soaps_is_public_idx on soaps(is_public);

-- Likes
create table likes (
  user_id uuid references profiles(id) on delete cascade,
  soap_id uuid references soaps(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, soap_id)
);
alter table likes enable row level security;
create policy "Likes viewable" on likes for select using (true);
create policy "Users manage own likes" on likes for all using (auth.uid() = user_id);

-- Orders
create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  soap_id uuid references soaps(id),
  size text not null,
  quantity integer not null default 1,
  gift_message text,
  address jsonb,
  status text default 'confirmed',
  created_at timestamptz default now()
);
alter table orders enable row level security;
create policy "Users view own orders" on orders for select using (auth.uid() = user_id);
create policy "Users create orders" on orders for insert with check (auth.uid() = user_id);
```

- [ ] **Exécuter la migration dans Supabase Dashboard** (SQL Editor)

- [ ] **Créer 002_seed_ingredients.sql** avec les 28 ingrédients du fichier `docs/data/ingredients-seed.md`

```sql
insert into ingredients (name, inci_name, category, description, good_for, avoid_for, allergens, properties, scent_profile, color_hex, default_pct, min_pct, max_pct) values
('Huile de coco', 'Cocos Nucifera Oil', 'huile_base', 'Huile lavante et moussante par excellence.', ARRAY['peau_normale','peau_grasse','acne'], ARRAY['peau_seche','eczema'], ARRAY[]::text[], ARRAY['lavant','moussant','purifiant'], null, '#FFF8E7', 30, 15, 40),
('Huile d''olive', 'Olea Europaea Fruit Oil', 'huile_base', 'Huile nourrissante riche en acide oléique.', ARRAY['peau_seche','peau_sensible','eczema','psoriasis','peau_normale'], ARRAY['peau_grasse'], ARRAY[]::text[], ARRAY['hydratant','nourrissant','apaisant','anti_age'], null, '#C8D96B', 30, 20, 60),
('Huile de ricin', 'Ricinus Communis Seed Oil', 'huile_base', 'Booste la mousse et la tenue du savon.', ARRAY['peau_normale','peau_grasse','peau_seche'], ARRAY['psoriasis'], ARRAY[]::text[], ARRAY['moussant','conditionneur'], null, '#E8D5A3', 5, 2, 10),
('Huile d''amande douce', 'Prunus Amygdalus Dulcis Oil', 'huile_base', 'Huile légère et douce pour peaux fragiles.', ARRAY['peau_seche','peau_sensible','eczema','peau_normale'], ARRAY[]::text[], ARRAY['amande'], ARRAY['adoucissant','hydratant','apaisant'], null, '#F5E6C8', 20, 10, 30),
('Huile de jojoba', 'Simmondsia Chinensis Seed Oil', 'huile_base', 'Régule le sébum, ne graisse pas.', ARRAY['peau_grasse','peau_mixte','acne','peau_sensible','peau_normale'], ARRAY[]::text[], ARRAY[]::text[], ARRAY['regulateur_sebum','hydratant','anti_acne'], null, '#F0D080', 10, 5, 20),
('Huile d''argan', 'Argania Spinosa Kernel Oil', 'huile_base', '"Or liquide" riche en vitamine E, anti-âge.', ARRAY['peau_seche','rides','peau_normale','peau_mixte'], ARRAY[]::text[], ARRAY[]::text[], ARRAY['anti_age','reparateur','antioxydant'], null, '#E8A830', 10, 5, 20),
('Beurre de karité', 'Butyrospermum Parkii Butter', 'beurre', 'Beurre ultra-nourrissant pour peaux sèches et irritées.', ARRAY['peau_seche','eczema','psoriasis','peau_sensible','rides'], ARRAY['peau_grasse'], ARRAY[]::text[], ARRAY['hydratant','cicatrisant','apaisant','anti_inflammatoire'], null, '#F5ECD0', 15, 5, 25),
('Beurre de cacao', 'Theobroma Cacao Seed Butter', 'beurre', 'Beurre durci et fondant, sent le chocolat.', ARRAY['peau_seche','peau_normale','rides'], ARRAY['peau_grasse','acne'], ARRAY[]::text[], ARRAY['hydratant','nourrissant','antioxydant'], 'fruite', '#8B5E3C', 10, 5, 15),
('Beurre de mangue', 'Mangifera Indica Seed Butter', 'beurre', 'Plus léger que le karité, idéal pour peaux délicates.', ARRAY['peau_sensible','peau_normale','peau_mixte','psoriasis'], ARRAY[]::text[], ARRAY['mangue'], ARRAY['adoucissant','hydratant','emollient'], 'fruite', '#F0C060', 10, 5, 15),
('Argile verte', 'Illite', 'actif', 'Argile purifiante, nettoie les pores en profondeur.', ARRAY['peau_grasse','acne','peau_mixte'], ARRAY['peau_seche','eczema','peau_sensible'], ARRAY[]::text[], ARRAY['purifiant','absorbant','detoxifiant','anti_acne'], null, '#8FAF6E', 5, 2, 8),
('Argile blanche', 'Kaolin', 'actif', 'Argile douce, la plus tolérée. Nettoie sans agresser.', ARRAY['peau_sensible','peau_seche','peau_normale','eczema'], ARRAY[]::text[], ARRAY[]::text[], ARRAY['purifiant','doux','matifiant'], null, '#F5F0E8', 5, 2, 10),
('Argile rose', 'Kaolin', 'actif', 'Mix équilibrant, convient à tous les types de peau.', ARRAY['peau_mixte','peau_normale','peau_sensible','peau_seche'], ARRAY[]::text[], ARRAY[]::text[], ARRAY['equilibrant','doux','purifiant'], null, '#E8B0A0', 5, 2, 8),
('Avoine colloïdale', 'Avena Sativa Kernel Flour', 'actif', 'Soulage les démangeaisons et l''inflammation.', ARRAY['eczema','psoriasis','peau_sensible','peau_seche'], ARRAY[]::text[], ARRAY['gluten'], ARRAY['apaisant','anti_prurit','anti_inflammatoire','calmant'], null, '#E8D8B0', 5, 2, 8),
('Charbon actif', 'Charcoal Powder', 'actif', 'Absorbe les impuretés et toxines des pores.', ARRAY['peau_grasse','acne','peau_mixte'], ARRAY['peau_seche','eczema','psoriasis'], ARRAY[]::text[], ARRAY['detoxifiant','purifiant','anti_acne'], null, '#2A2A2A', 3, 1, 5),
('Miel', 'Mel', 'actif', 'Antibactérien naturel, attire l''humidité sur la peau.', ARRAY['peau_seche','peau_normale','acne','peau_sensible'], ARRAY[]::text[], ARRAY['propolis'], ARRAY['antibacterien','hydratant','cicatrisant'], 'fruite', '#F0A830', 3, 1, 5),
('Aloe vera', 'Aloe Barbadensis Leaf Juice Powder', 'actif', 'Hydrate, apaise et régénère.', ARRAY['peau_sensible','eczema','psoriasis','peau_seche','acne'], ARRAY[]::text[], ARRAY[]::text[], ARRAY['hydratant','apaisant','regenerant','anti_inflammatoire'], null, '#B8D8A0', 3, 1, 5),
('Calendula', 'Calendula Officinalis Flower Extract', 'actif', 'Extrait de souci. Cicatrisant et anti-inflammatoire.', ARRAY['eczema','psoriasis','peau_sensible','peau_seche'], ARRAY[]::text[], ARRAY['asteraceae'], ARRAY['cicatrisant','anti_inflammatoire','apaisant'], 'floral', '#F0B840', 3, 1, 5),
('HE Lavande vraie', 'Lavandula Angustifolia Oil', 'huile_essentielle', 'L''huile essentielle universelle. Apaisante et cicatrisante.', ARRAY['peau_sensible','eczema','peau_normale','peau_seche','acne'], ARRAY[]::text[], ARRAY['linalool'], ARRAY['apaisant','cicatrisant','anti_infectieux'], 'floral', '#9B8EC4', 1.5, 0.5, 3),
('HE Tea Tree', 'Melaleuca Alternifolia Leaf Oil', 'huile_essentielle', 'Antibactérienne. Référence anti-acné.', ARRAY['peau_grasse','acne','peau_mixte'], ARRAY['peau_sensible','eczema'], ARRAY['terpinene'], ARRAY['antibacterien','antifongique','purifiant','anti_acne'], 'frais', '#C8E8C0', 1, 0.5, 2),
('HE Rose de Damas', 'Rosa Damascena Flower Oil', 'huile_essentielle', 'Huile précieuse, anti-âge. Odeur florale luxueuse.', ARRAY['peau_seche','rides','peau_normale','peau_sensible'], ARRAY[]::text[], ARRAY['geraniol','citronellol','eugenol'], ARRAY['anti_age','regenerant','hydratant'], 'floral', '#F0A0B0', 1, 0.3, 2),
('HE Menthe poivrée', 'Mentha Piperita Oil', 'huile_essentielle', 'Fraîcheur intense, effet tonique et purifiant.', ARRAY['peau_grasse','peau_mixte','peau_normale'], ARRAY['peau_sensible','eczema','psoriasis'], ARRAY['menthol'], ARRAY['purifiant','tonique','rafraichissant'], 'frais', '#A8D8B0', 1, 0.3, 2),
('HE Ylang-ylang', 'Cananga Odorata Flower Oil', 'huile_essentielle', 'Rééquilibre le sébum. Odeur florale exotique.', ARRAY['peau_grasse','peau_mixte','peau_normale'], ARRAY['peau_sensible'], ARRAY['benzyl_benzoate','farnesol'], ARRAY['regulateur_sebum','relaxant'], 'floral', '#F8E080', 0.5, 0.2, 1),
('HE Cèdre de l''Atlas', 'Cedrus Atlantica Bark Oil', 'huile_essentielle', 'Boisé chaud et profond. Tonique et purifiant.', ARRAY['peau_grasse','peau_mixte','peau_normale'], ARRAY['peau_sensible'], ARRAY[]::text[], ARRAY['purifiant','tonique','regulateur_sebum'], 'boise', '#A0784A', 1, 0.3, 2),
('HE Orange douce', 'Citrus Sinensis Peel Oil', 'huile_essentielle', 'Agrume fruité et joyeux. Purifiant doux, anti-stress.', ARRAY['peau_normale','peau_grasse','peau_mixte'], ARRAY['peau_sensible'], ARRAY['limonene'], ARRAY['purifiant','anti_stress','tonique'], 'fruite', '#F0A040', 1, 0.5, 2),
('Spiruline', 'Arthrospira Platensis Powder', 'colorant', 'Algue bleue-verte. Colore en vert, antioxydant.', ARRAY['peau_normale','peau_grasse','peau_mixte'], ARRAY[]::text[], ARRAY[]::text[], ARRAY['antioxydant','detoxifiant'], null, '#4A9B6A', 0.5, 0.2, 1),
('Curcuma', 'Curcuma Longa Root Powder', 'colorant', 'Épice dorée. Donne une couleur jaune-orangée.', ARRAY['peau_normale','acne','peau_grasse'], ARRAY['peau_sensible'], ARRAY[]::text[], ARRAY['anti_inflammatoire','antioxydant'], null, '#E8A020', 0.5, 0.2, 1),
('Oxyde de fer rouge', 'Iron Oxides (CI 77491)', 'colorant', 'Pigment minéral. Teinte de terracotta à rose.', ARRAY['peau_normale','peau_grasse','peau_seche','peau_sensible','peau_mixte'], ARRAY[]::text[], ARRAY[]::text[], ARRAY['colorant'], null, '#C05030', 0.5, 0.1, 1),
('Poudre de betterave', 'Beta Vulgaris Root Powder', 'colorant', 'Colorant naturel rosé-violet. Antioxydant.', ARRAY['peau_normale','peau_grasse','peau_seche','peau_sensible','peau_mixte'], ARRAY[]::text[], ARRAY[]::text[], ARRAY['colorant','antioxydant'], null, '#C060A0', 0.5, 0.2, 1);
```

- [ ] **Exécuter le seed dans Supabase Dashboard**

- [ ] **Commit**
```bash
git add supabase/
git commit -m "feat: add Supabase schema and ingredient seed data"
```

---

## Task 3 : Stores Zustand

**Files:**
- Create: `store/useAuthStore.ts`
- Create: `store/useRecetteStore.ts`
- Create: `store/useCommandeStore.ts`

- [ ] **Créer store/useAuthStore.ts**
```typescript
import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/types'

interface AuthState {
  profile: Profile | null
  session: any | null
  setSession: (session: any) => void
  setProfile: (profile: Profile | null) => void
  signOut: () => Promise<void>
  fetchProfile: (userId: string) => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  profile: null,
  session: null,
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  signOut: async () => {
    await supabase.auth.signOut()
    set({ profile: null, session: null })
  },
  fetchProfile: async (userId) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    set({ profile: data })
  },
}))
```

- [ ] **Créer store/useRecetteStore.ts**
```typescript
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
    // Recalcule les autres proportionnellement pour rester à 100%
    const total = recette.ingredients.reduce((sum, i) => sum + i.pct, 0)
    const oldItem = recette.ingredients.find(i => i.ingredient.id === ingredientId)
    if (!oldItem) return
    const diff = pct - oldItem.pct
    const others = recette.ingredients.filter(i => i.ingredient.id !== ingredientId)
    const othersTotal = others.reduce((sum, i) => sum + i.pct, 0)
    const updated = recette.ingredients.map(item => {
      if (item.ingredient.id === ingredientId) return { ...item, pct }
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
```

- [ ] **Créer store/useCommandeStore.ts**
```typescript
import { create } from 'zustand'
import type { Soap, SoapSize } from '@/types'

interface CommandeState {
  soap: Soap | null
  size: SoapSize
  quantity: number
  giftMessage: string
  isGift: boolean
  setSoap: (soap: Soap) => void
  setSize: (size: SoapSize) => void
  setQuantity: (qty: number) => void
  setGiftMessage: (msg: string) => void
  setIsGift: (val: boolean) => void
  total: () => number
  reset: () => void
}

const PRICES: Record<SoapSize, number> = { S: 8, M: 12, L: 16 }

export const useCommandeStore = create<CommandeState>((set, get) => ({
  soap: null,
  size: 'M',
  quantity: 1,
  giftMessage: '',
  isGift: false,
  setSoap: (soap) => set({ soap }),
  setSize: (size) => set({ size }),
  setQuantity: (quantity) => set({ quantity }),
  setGiftMessage: (giftMessage) => set({ giftMessage }),
  setIsGift: (isGift) => set({ isGift }),
  total: () => PRICES[get().size] * get().quantity,
  reset: () => set({ soap: null, size: 'M', quantity: 1, giftMessage: '', isGift: false }),
}))
```

- [ ] **Commit**
```bash
git add store/
git commit -m "feat: add Zustand stores for auth, recipe and order"
```

---

## Task 4 : Logique scoring (TDD)

**Files:**
- Create: `lib/scoring.ts`
- Create: `lib/__tests__/scoring.test.ts`
- Create: `lib/allergenes.ts`
- Create: `lib/__tests__/allergenes.test.ts`

- [ ] **Écrire les tests scoring (lib/__tests__/scoring.test.ts)**
```typescript
import { generateRecette } from '../scoring'

const mockIngredients = [
  { id: '1', name: 'Huile de coco', category: 'huile_base', good_for: ['peau_grasse'], avoid_for: ['peau_seche'], allergens: [], scent_profile: null, color_hex: '#FFF', default_pct: 30, min_pct: 15, max_pct: 40, inci_name: '', description: '', properties: [] },
  { id: '2', name: 'Huile d\'olive', category: 'huile_base', good_for: ['peau_seche', 'eczema'], avoid_for: [], allergens: [], scent_profile: null, color_hex: '#CCC', default_pct: 30, min_pct: 20, max_pct: 60, inci_name: '', description: '', properties: [] },
  { id: '3', name: 'Karité', category: 'beurre', good_for: ['peau_seche', 'eczema'], avoid_for: ['peau_grasse'], allergens: [], scent_profile: null, color_hex: '#EEE', default_pct: 15, min_pct: 5, max_pct: 25, inci_name: '', description: '', properties: [] },
  { id: '4', name: 'Argile verte', category: 'actif', good_for: ['peau_grasse', 'acne'], avoid_for: ['eczema'], allergens: [], scent_profile: null, color_hex: '#8F8', default_pct: 5, min_pct: 2, max_pct: 8, inci_name: '', description: '', properties: [] },
  { id: '5', name: 'HE Lavande', category: 'huile_essentielle', good_for: ['peau_sensible'], avoid_for: [], allergens: ['linalool'], scent_profile: 'floral', color_hex: '#99C', default_pct: 1.5, min_pct: 0.5, max_pct: 3, inci_name: '', description: '', properties: [] },
]

describe('generateRecette', () => {
  it('recommande les ingrédients good_for la peau sèche', () => {
    const recette = generateRecette({ skin_type: 'seche', problem: 'aucun', scent: 'neutre', color: '#FFF', shape: 'rectangle' }, mockIngredients)
    const ids = recette.ingredients.map(i => i.ingredient.id)
    expect(ids).toContain('2') // olive bonne pour peau sèche
    expect(ids).toContain('3') // karité bon pour peau sèche
    expect(ids).not.toContain('4') // argile verte mauvaise pour eczema
  })

  it('exclut les ingrédients avoid_for le problème', () => {
    const recette = generateRecette({ skin_type: 'normale', problem: 'eczema', scent: 'neutre', color: '#FFF', shape: 'rectangle' }, mockIngredients)
    const ids = recette.ingredients.map(i => i.ingredient.id)
    expect(ids).not.toContain('4') // argile verte avoid_for eczema
  })

  it('sélectionne la HE correspondant au scent profile', () => {
    const recette = generateRecette({ skin_type: 'normale', problem: 'aucun', scent: 'floral', color: '#FFF', shape: 'rectangle' }, mockIngredients)
    const ids = recette.ingredients.map(i => i.ingredient.id)
    expect(ids).toContain('5') // HE Lavande = floral
  })

  it('total des pourcentages = 100', () => {
    const recette = generateRecette({ skin_type: 'seche', problem: 'aucun', scent: 'neutre', color: '#FFF', shape: 'rectangle' }, mockIngredients)
    const total = recette.ingredients.reduce((sum, i) => sum + i.pct, 0)
    expect(Math.round(total)).toBe(100)
  })
})
```

- [ ] **Lancer le test (doit échouer)**
```bash
npx jest lib/__tests__/scoring.test.ts
# Expected: FAIL — generateRecette not found
```

- [ ] **Implémenter lib/scoring.ts**
```typescript
import type { Ingredient, Recette, RecetteIngredient } from '@/types'

interface QuestionnaireAnswers {
  skin_type: string
  problem: string
  scent: string
  color: string
  shape: string
}

export function generateRecette(answers: QuestionnaireAnswers, allIngredients: Ingredient[]): Recette {
  const { skin_type, problem, scent } = answers

  // Score chaque ingrédient
  const scored = allIngredients.map(ing => {
    let score = 0
    if (ing.good_for.includes(skin_type)) score += 2
    if (ing.good_for.includes(problem) && problem !== 'aucun') score += 3
    if (ing.avoid_for.includes(skin_type)) score -= 5
    if (ing.avoid_for.includes(problem) && problem !== 'aucun') score -= 5
    if (ing.scent_profile === scent) score += 2
    return { ingredient: ing, score }
  }).filter(s => s.score > -3)

  // Sélection par catégorie
  const byCategory = (cat: string, count: number) =>
    scored
      .filter(s => s.ingredient.category === cat)
      .sort((a, b) => b.score - a.score)
      .slice(0, count)
      .map(s => ({ ingredient: s.ingredient, pct: s.ingredient.default_pct }))

  const huiles = byCategory('huile_base', 2)
  const beurres = byCategory('beurre', 1)
  const actifs = byCategory('actif', 2)
  const he = scent !== 'neutre' ? byCategory('huile_essentielle', 1) : []
  const colorants = byCategory('colorant', 1)

  const selected = [...huiles, ...beurres, ...actifs, ...he, ...colorants]

  // Normaliser à 100%
  const total = selected.reduce((sum, i) => sum + i.pct, 0)
  const normalized = selected.map(i => ({
    ...i,
    pct: Math.round((i.pct / total) * 100 * 10) / 10
  }))

  // Ajuster le dernier pour compenser les arrondis
  const diff = 100 - normalized.reduce((sum, i) => sum + i.pct, 0)
  if (normalized.length > 0) normalized[0].pct += diff

  return {
    ingredients: normalized,
    skin_type: answers.skin_type as any,
    target_problem: answers.problem as any,
    scent_profile: answers.scent as any,
    color: answers.color,
    shape: answers.shape as any,
    mode: 'novice',
  }
}
```

- [ ] **Lancer le test (doit passer)**
```bash
npx jest lib/__tests__/scoring.test.ts
# Expected: PASS
```

- [ ] **Écrire tests allergènes (lib/__tests__/allergenes.test.ts)**
```typescript
import { detecterAllergenes } from '../allergenes'
import type { RecetteIngredient } from '@/types'

const mockRecette: RecetteIngredient[] = [
  { ingredient: { id: '1', name: 'HE Lavande', allergens: ['linalool'], good_for: [], avoid_for: [], category: 'huile_essentielle', inci_name: '', description: '', properties: [], scent_profile: 'floral', color_hex: '', default_pct: 1, min_pct: 0.5, max_pct: 3 }, pct: 1.5 },
  { ingredient: { id: '2', name: 'Huile olive', allergens: [], good_for: [], avoid_for: [], category: 'huile_base', inci_name: '', description: '', properties: [], scent_profile: null, color_hex: '', default_pct: 30, min_pct: 20, max_pct: 60 }, pct: 30 },
]

describe('detecterAllergenes', () => {
  it('retourne les allergènes présents dans la recette', () => {
    const result = detecterAllergenes(mockRecette, [])
    expect(result.allergenesDansRecette).toContain('linalool')
  })

  it('retourne les allergènes de l\'utilisateur présents dans la recette', () => {
    const result = detecterAllergenes(mockRecette, ['linalool', 'menthol'])
    expect(result.allergenesDangereux).toContain('linalool')
    expect(result.allergenesDangereux).not.toContain('menthol')
  })

  it('retourne vide si aucun allergène commun', () => {
    const result = detecterAllergenes(mockRecette, ['amande'])
    expect(result.allergenesDangereux).toHaveLength(0)
  })
})
```

- [ ] **Implémenter lib/allergenes.ts**
```typescript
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
```

- [ ] **Lancer tous les tests**
```bash
npx jest lib/__tests__/
# Expected: PASS (2 suites)
```

- [ ] **Commit**
```bash
git add lib/
git commit -m "feat: add scoring algorithm and allergen detection with tests"
```

---

## Task 5 : Layout, Auth screens & UI components

**Files:**
- Create: `app/_layout.tsx`
- Create: `app/(tabs)/_layout.tsx`
- Create: `app/auth/login.tsx`
- Create: `app/auth/register.tsx`
- Create: `app/auth/onboarding-allergies.tsx`
- Create: `app/commande-success.tsx`
- Create: `components/ui/AuthGate.tsx`
- Create: `components/ui/Toast.tsx`
- Create: `components/ui/LoadingScreen.tsx`

- [ ] **Créer app/_layout.tsx** (écoute la session Supabase)
```typescript
import { useEffect } from 'react'
import { Stack } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'

export default function RootLayout() {
  const { setSession, fetchProfile } = useAuthStore()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) fetchProfile(session.user.id)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) fetchProfile(session.user.id)
    })
    return () => subscription.unsubscribe()
  }, [])

  return <Stack screenOptions={{ headerShown: false }} />
}
```

- [ ] **Créer app/(tabs)/_layout.tsx** (barre de navigation)
```typescript
import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#8B4513', headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} /> }} />
      <Tabs.Screen name="creer" options={{ title: 'Créer', tabBarIcon: ({ color }) => <Ionicons name="flask" size={24} color={color} /> }} />
      <Tabs.Screen name="commander" options={{ title: 'Commander', tabBarIcon: ({ color }) => <Ionicons name="cart" size={24} color={color} /> }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: ({ color }) => <Ionicons name="person" size={24} color={color} /> }} />
    </Tabs>
  )
}
```

- [ ] **Créer app/auth/login.tsx** (formulaire email + mot de passe)

- [ ] **Créer app/auth/register.tsx** (formulaire inscription)

- [ ] **Créer app/auth/onboarding-allergies.tsx** (sélection allergies EU 26 post-inscription)

- [ ] **Créer components/ui/AuthGate.tsx** (wraps un handler pour rediriger si non connecté)
```typescript
import { useRouter } from 'expo-router'
import { useAuthStore } from '@/store/useAuthStore'

// Usage: <AuthGate action="fork">{(onPress) => <Button onPress={onPress} />}</AuthGate>
interface AuthGateProps {
  action: string
  onAuthenticated: () => void
  children: (onPress: () => void) => React.ReactNode
}

export function AuthGate({ action, onAuthenticated, children }: AuthGateProps) {
  const { session } = useAuthStore()
  const router = useRouter()

  const handlePress = () => {
    if (!session) {
      router.push({ pathname: '/auth/login', params: { redirect: action } })
      return
    }
    onAuthenticated()
  }

  return <>{children(handlePress)}</>
}
```

- [ ] **Créer app/auth/login.tsx**
```typescript
import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleLogin = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); return }
    router.back()
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Connexion</Text>
      {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" accessibilityLabel="Adresse email" />
      <TextInput style={styles.input} placeholder="Mot de passe" value={password} onChangeText={setPassword} secureTextEntry accessibilityLabel="Mot de passe" />
      <TouchableOpacity style={styles.button} onPress={handleLogin} accessibilityRole="button">
        <Text style={styles.buttonText}>Se connecter</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push('/auth/register')} accessibilityRole="link">
        <Text style={styles.link}>Pas encore de compte ? S'inscrire</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 32 },
  input: { borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 16 },
  button: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { textAlign: 'center', color: '#8B4513', marginTop: 16 },
  error: { color: '#C0392B', marginBottom: 12 },
})
```

- [ ] **Créer app/auth/register.tsx** (même structure que login + champ username, appel `supabase.auth.signUp`)

- [ ] **Créer app/auth/onboarding-allergies.tsx**
```typescript
import { useState } from 'react'
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'

const EU26_ALLERGENES = [
  'amyl_cinnamal', 'benzyl_alcohol', 'cinnamyl_alcohol', 'citral', 'eugenol',
  'hydroxycitronellal', 'isoeugenol', 'amylcinnamyl_alcohol', 'benzyl_salicylate',
  'cinnamal', 'coumarin', 'geraniol', 'hydroxyisohexyl', 'anise_alcohol',
  'benzyl_cinnamate', 'farnesol', 'butylphenyl', 'linalool', 'benzyl_benzoate',
  'citronellol', 'hexyl_cinnamal', 'limonene', 'methyl_2_octynoate',
  'alpha_isomethyl_ionone', 'oak_moss', 'tree_moss',
]

export default function OnboardingAllergiesScreen() {
  const [selected, setSelected] = useState<string[]>([])
  const { profile, fetchProfile, session } = useAuthStore()
  const router = useRouter()

  const toggle = (a: string) =>
    setSelected(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a])

  const handleSave = async () => {
    if (!session) return
    await supabase.from('profiles').update({ allergies: selected }).eq('id', session.user.id)
    await fetchProfile(session.user.id)
    router.replace('/')
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Vos allergies</Text>
      <Text style={styles.subtitle}>Sélectionnez vos allergènes connus (liste EU 26). Vous pouvez passer cette étape.</Text>
      <FlatList
        data={EU26_ALLERGENES}
        keyExtractor={i => i}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.item, selected.includes(item) && styles.itemSelected]}
            onPress={() => toggle(item)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected.includes(item) }}
            accessibilityLabel={item.replace(/_/g, ' ')}
          >
            <Text>{item.replace(/_/g, ' ')}</Text>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity style={styles.button} onPress={handleSave} accessibilityRole="button">
        <Text style={styles.buttonText}>Enregistrer et continuer</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.replace('/')} accessibilityRole="link">
        <Text style={styles.skip}>Passer cette étape</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { color: '#555', marginBottom: 16 },
  item: { padding: 12, borderRadius: 8, backgroundColor: '#F5F0E8', marginBottom: 8 },
  itemSelected: { backgroundColor: '#8B4513', },
  button: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 16 },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  skip: { textAlign: 'center', color: '#888', marginTop: 12 },
})
```

- [ ] **Créer app/commande-success.tsx**
```typescript
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function CommandeSuccessScreen() {
  const router = useRouter()
  return (
    <View style={styles.container}>
      <Ionicons name="checkmark-circle" size={80} color="#27AE60" accessibilityLabel="Commande confirmée" />
      <Text style={styles.title}>Commande confirmée !</Text>
      <Text style={styles.subtitle}>Votre savon est en cours de fabrication.{'\n'}Livraison sous 7–10 jours.</Text>
      <TouchableOpacity style={styles.button} onPress={() => router.replace('/')} accessibilityRole="button">
        <Text style={styles.buttonText}>Retour à l'accueil</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { fontSize: 26, fontWeight: 'bold', marginTop: 24, marginBottom: 12 },
  subtitle: { textAlign: 'center', color: '#555', fontSize: 16, lineHeight: 24 },
  button: { marginTop: 32, backgroundColor: '#8B4513', borderRadius: 12, padding: 16, paddingHorizontal: 32 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
})
```

- [ ] **Créer components/ui/Toast.tsx**
```typescript
import { useEffect } from 'react'
import { Animated, Text, StyleSheet } from 'react-native'

interface Props { message: string; visible: boolean }

export function Toast({ message, visible }: Props) {
  const opacity = new Animated.Value(0)
  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(2000),
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start()
    }
  }, [visible, message])

  return (
    <Animated.View style={[styles.toast, { opacity }]} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  toast: { position: 'absolute', bottom: 80, left: 24, right: 24, backgroundColor: '#333', borderRadius: 12, padding: 14, alignItems: 'center' },
  text: { color: '#fff', fontWeight: '600' },
})
```

- [ ] **Créer components/ui/LoadingScreen.tsx**
```typescript
import { View, ActivityIndicator, StyleSheet } from 'react-native'

export function LoadingScreen() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#8B4513" accessibilityLabel="Chargement en cours" />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
})
```

- [ ] **Commit**
```bash
git add app/ components/ui/
git commit -m "feat: add auth screens, UI components and success screen"
```

---

## Task 6 : Questionnaire (mode novice)

**Files:**
- Create: `components/configurateur/Questionnaire.tsx`
- Modify: `app/(tabs)/creer.tsx`

- [ ] **Créer components/configurateur/Questionnaire.tsx**

Stepper 5 étapes avec state local :
```typescript
import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import type { SkinType, Problem, ScentProfile, SoapShape } from '@/types'

interface QuestionnaireAnswers {
  skin_type: SkinType | null
  problem: Problem | null
  scent: ScentProfile | null
  color: string | null
  shape: SoapShape | null
}

const COLORS_MAP = [
  { label: 'Blanc naturel', hex: '#F5F0E8', colorant: null },
  { label: 'Jaune miel', hex: '#E8A020', colorant: 'curcuma' },
  { label: 'Orange', hex: '#F0A040', colorant: 'curcuma+oxyde' },
  { label: 'Terracotta', hex: '#C05030', colorant: 'oxyde_rouge' },
  { label: 'Rose', hex: '#F0A0B0', colorant: 'oxyde_rouge_faible' },
  { label: 'Mauve', hex: '#C060A0', colorant: 'betterave' },
  { label: 'Vert', hex: '#4A9B6A', colorant: 'spiruline' },
  { label: 'Noir', hex: '#2A2A2A', colorant: 'charbon' },
]

interface Props {
  onComplete: (answers: QuestionnaireAnswers) => void
}

export function Questionnaire({ onComplete }: Props) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({
    skin_type: null, problem: null, scent: null, color: null, shape: null
  })

  const steps = [
    { question: 'Quel est votre type de peau ?', options: ['seche', 'grasse', 'mixte', 'sensible', 'normale'], key: 'skin_type' },
    { question: 'Avez-vous un problème ciblé ?', options: ['eczema', 'acne', 'psoriasis', 'rides', 'aucun'], key: 'problem' },
    { question: 'Quelle odeur préférez-vous ?', options: ['floral', 'boise', 'fruite', 'frais', 'neutre'], key: 'scent' },
    { question: 'Choisissez une couleur', options: COLORS_MAP.map(c => c.label), key: 'color', isColor: true },
    { question: 'Quelle forme pour votre savon ?', options: ['rectangle', 'ovale', 'coeur', 'etoile'], key: 'shape' },
  ]

  const handleSelect = (value: string) => {
    const key = steps[step].key as keyof QuestionnaireAnswers
    const color = key === 'color' ? COLORS_MAP.find(c => c.label === value)?.hex ?? value : value
    const newAnswers = { ...answers, [key]: key === 'color' ? color : value }
    setAnswers(newAnswers)
    if (step < steps.length - 1) {
      setStep(step + 1)
    } else {
      onComplete(newAnswers as QuestionnaireAnswers)
    }
  }

  const current = steps[step]
  return (
    <View style={styles.container}>
      <Text style={styles.progress}>Étape {step + 1}/{steps.length}</Text>
      <Text style={styles.question} accessibilityRole="header">{current.question}</Text>
      {current.options.map(opt => (
        <TouchableOpacity
          key={opt}
          style={styles.option}
          onPress={() => handleSelect(opt)}
          accessibilityLabel={opt}
          accessibilityRole="button"
        >
          <Text style={styles.optionText}>{opt}</Text>
        </TouchableOpacity>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  progress: { fontSize: 12, color: '#888', marginBottom: 8 },
  question: { fontSize: 22, fontWeight: 'bold', marginBottom: 24 },
  option: { padding: 16, borderRadius: 12, backgroundColor: '#F5F0E8', marginBottom: 12 },
  optionText: { fontSize: 16, textAlign: 'center' },
})
```

- [ ] **Intégrer dans app/(tabs)/creer.tsx**
```typescript
import { useState } from 'react'
import { View } from 'react-native'
import { Questionnaire } from '@/components/configurateur/Questionnaire'
import { Flacon } from '@/components/flacon/Flacon'
import { useRecetteStore } from '@/store/useRecetteStore'
import { generateRecette } from '@/lib/scoring'
import { supabase } from '@/lib/supabase'

export default function CreerScreen() {
  const [mode, setMode] = useState<'questionnaire' | 'flacon'>('questionnaire')
  const { setRecette, recette } = useRecetteStore()
  // allIngredients chargés depuis Supabase au montage

  const handleQuestionnaireComplete = async (answers: any) => {
    const { data: ingredients } = await supabase.from('ingredients').select('*') // supabase importé depuis '@/lib/supabase'
    const recetteGeneree = generateRecette(answers, ingredients ?? [])
    setRecette(recetteGeneree)
    setMode('flacon')
  }

  if (mode === 'questionnaire') return <Questionnaire onComplete={handleQuestionnaireComplete} />
  if (mode === 'flacon' && recette) return <Flacon recette={recette} />
  return null
}
```

- [ ] **Commit**
```bash
git add components/configurateur/ app/(tabs)/creer.tsx
git commit -m "feat: add questionnaire stepper (mode novice)"
```

---

## Task 7 : Flacon SVG

**Files:**
- Create: `components/flacon/Flacon.tsx`
- Create: `components/flacon/CoucheIngredient.tsx`
- Create: `components/flacon/PanneauEdition.tsx`
- Create: `components/configurateur/AlerteAllergene.tsx`

- [ ] **Créer components/flacon/CoucheIngredient.tsx**
```typescript
import { Rect, Text as SvgText } from 'react-native-svg'
import type { RecetteIngredient } from '@/types'

interface Props {
  item: RecetteIngredient
  y: number
  height: number
  width: number
  onPress: () => void
}

export function CoucheIngredient({ item, y, height, width, onPress }: Props) {
  return (
    <>
      <Rect
        x={0} y={y} width={width} height={height}
        fill={item.ingredient.color_hex}
        opacity={0.85}
        onPress={onPress}
        accessibilityLabel={`${item.ingredient.name} : ${item.pct}%`}
      />
      {height > 20 && (
        <SvgText x={width / 2} y={y + height / 2 + 5} fontSize={11} textAnchor="middle" fill="#333">
          {item.ingredient.name} {item.pct}%
        </SvgText>
      )}
    </>
  )
}
```

- [ ] **Créer components/flacon/Flacon.tsx** (ClipPath appliqué sur le groupe de couches)
```typescript
import { useState } from 'react'
import { View, StyleSheet, Dimensions } from 'react-native'
import Svg, { ClipPath, Rect, Defs, G } from 'react-native-svg'
import { CoucheIngredient } from './CoucheIngredient'
import { PanneauEdition } from './PanneauEdition'
import type { Recette, RecetteIngredient } from '@/types'

const { width } = Dimensions.get('window')
const FLACON_W = width * 0.6
const FLACON_H = FLACON_W * 1.6

interface Props { recette: Recette }

export function Flacon({ recette }: Props) {
  const [selected, setSelected] = useState<RecetteIngredient | null>(null)

  let currentY = 0
  const couches = [...recette.ingredients].reverse().map(item => {
    const height = (item.pct / 100) * FLACON_H
    const y = currentY
    currentY += height
    return { item, y, height }
  })

  return (
    <View style={styles.container}>
      <Svg width={FLACON_W} height={FLACON_H} accessibilityLabel="Visualisation de votre savon">
        <Defs>
          <ClipPath id="flacon-clip">
            <Rect x={0} y={0} width={FLACON_W} height={FLACON_H} rx={20} />
          </ClipPath>
        </Defs>
        {/* G applique le clipPath à toutes les couches — les arrondit dans le flacon */}
        <G clipPath="url(#flacon-clip)">
          {couches.map(({ item, y, height }) => (
            <CoucheIngredient
              key={item.ingredient.id}
              item={item} y={y} height={height} width={FLACON_W}
              onPress={() => setSelected(item)}
            />
          ))}
        </G>
      </Svg>

      {selected && (
        <PanneauEdition
          item={selected}
          recette={recette}
          onClose={() => setSelected(null)}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
})
```

- [ ] **Créer components/flacon/PanneauEdition.tsx** (slider + bouton changer ingrédient)

- [ ] **Créer components/configurateur/AlerteAllergene.tsx**
```typescript
import { View, Text, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

interface Props { allergenes: string[] }

export function AlerteAllergene({ allergenes }: Props) {
  if (allergenes.length === 0) return null
  return (
    <View style={styles.banner} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <Ionicons name="warning" size={20} color="#fff" accessibilityLabel="Avertissement" />
      <Text style={styles.text}>
        Allergène(s) détecté(s) : {allergenes.join(', ')}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', backgroundColor: '#C0392B', padding: 12, borderRadius: 8, alignItems: 'center', gap: 8 },
  text: { color: '#fff', flex: 1, fontWeight: '600' },
})
```

- [ ] **Commit**
```bash
git add components/flacon/ components/configurateur/AlerteAllergene.tsx
git commit -m "feat: add SVG flask visualization with layer editing"
```

---

## Task 6b : Mode Avancé

**Files:**
- Create: `components/configurateur/ModeAvance.tsx`
- Modify: `app/(tabs)/creer.tsx`

- [ ] **Créer components/configurateur/ModeAvance.tsx**
```typescript
import { useState, useEffect } from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native'
import Slider from '@react-native-community/slider'
import { supabase } from '@/lib/supabase'
import { detecterAllergenes } from '@/lib/allergenes'
import { AlerteAllergene } from './AlerteAllergene'
import { useAuthStore } from '@/store/useAuthStore'
import type { Ingredient, RecetteIngredient } from '@/types'

interface Props {
  onComplete: (ingredients: RecetteIngredient[]) => void
}

export function ModeAvance({ onComplete }: Props) {
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([])
  const [selected, setSelected] = useState<RecetteIngredient[]>([])
  const { profile } = useAuthStore()

  useEffect(() => {
    supabase.from('ingredients').select('*').then(({ data }) => setAllIngredients(data ?? []))
  }, [])

  const total = selected.reduce((sum, i) => sum + i.pct, 0)
  const allergenes = detecterAllergenes(selected, profile?.allergies ?? [])

  const addIngredient = (ing: Ingredient) => {
    if (selected.find(s => s.ingredient.id === ing.id)) return
    setSelected(prev => [...prev, { ingredient: ing, pct: ing.default_pct }])
  }

  const updatePct = (id: string, pct: number) => {
    setSelected(prev => prev.map(i => i.ingredient.id === id ? { ...i, pct } : i))
  }

  const compatibilityColor = total < 95 ? '#E67E22' : total > 105 ? '#C0392B' : '#27AE60'

  return (
    <View style={styles.container}>
      <AlerteAllergene allergenes={allergenes.allergenesDangereux} />
      <Text style={[styles.total, { color: compatibilityColor }]}>
        Total : {total.toFixed(1)}% {total < 95 ? '(incomplet)' : total > 105 ? '(trop)' : '✓'}
      </Text>
      <Text style={styles.sectionTitle}>Ingrédients sélectionnés</Text>
      {selected.map(item => (
        <View key={item.ingredient.id} style={styles.selectedItem}>
          <Text style={styles.ingName}>{item.ingredient.name}</Text>
          <Slider
            minimumValue={item.ingredient.min_pct}
            maximumValue={item.ingredient.max_pct}
            value={item.pct}
            onValueChange={(v) => updatePct(item.ingredient.id, Math.round(v * 10) / 10)}
            minimumTrackTintColor="#8B4513"
            accessibilityLabel={`Proportion de ${item.ingredient.name}`}
          />
          <Text style={styles.pctLabel}>{item.pct}%</Text>
        </View>
      ))}
      <Text style={styles.sectionTitle}>Ajouter un ingrédient</Text>
      <FlatList
        data={allIngredients.filter(i => !selected.find(s => s.ingredient.id === i.id))}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.addItem} onPress={() => addIngredient(item)} accessibilityRole="button" accessibilityLabel={`Ajouter ${item.name}`}>
            <View style={[styles.colorDot, { backgroundColor: item.color_hex }]} />
            <Text>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
      {Math.abs(total - 100) < 5 && (
        <TouchableOpacity style={styles.button} onPress={() => onComplete(selected)} accessibilityRole="button">
          <Text style={styles.buttonText}>Voir mon savon</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  total: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginVertical: 12 },
  selectedItem: { marginBottom: 12 },
  ingName: { fontWeight: '600' },
  pctLabel: { textAlign: 'right', color: '#888' },
  addItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, backgroundColor: '#F5F0E8', borderRadius: 8, marginBottom: 8 },
  colorDot: { width: 16, height: 16, borderRadius: 8 },
  button: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 16 },
  buttonText: { color: '#fff', fontWeight: 'bold' },
})
```

- [ ] **Ajouter toggle Novice/Avancé dans creer.tsx**
```typescript
// Ajouter en haut de CreerScreen, avant le rendu du questionnaire
const [configurateurMode, setConfigurateur] = useState<'novice' | 'avance'>('novice')

// Ajouter un switch en haut de l'écran
<View style={{ flexDirection: 'row', padding: 16 }}>
  <TouchableOpacity onPress={() => setConfigurateur('novice')} accessibilityRole="tab" accessibilityState={{ selected: configurateurMode === 'novice' }}>
    <Text>Mode Novice</Text>
  </TouchableOpacity>
  <TouchableOpacity onPress={() => setConfigurateur('avance')} accessibilityRole="tab" accessibilityState={{ selected: configurateurMode === 'avance' }}>
    <Text>Mode Avancé</Text>
  </TouchableOpacity>
</View>
```

- [ ] **Installer le slider**
```bash
npx expo install @react-native-community/slider
```

- [ ] **Commit**
```bash
git add components/configurateur/ModeAvance.tsx app/(tabs)/creer.tsx
git commit -m "feat: add advanced mode with free ingredient selection and sliders"
```

---

## Task 7b : Publication savon (upload + Supabase Storage)

**Files:**
- Modify: `components/flacon/Flacon.tsx`
- Create: `app/publication.tsx`

- [ ] **Installer react-native-view-shot**
```bash
npx expo install react-native-view-shot
```

- [ ] **Ajouter bouton Publier + capture SVG dans Flacon.tsx**
```typescript
import ViewShot, { captureRef } from 'react-native-view-shot'
import { useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'

// Dans le composant Flacon, ajouter :
const flaconRef = useRef<ViewShot>(null)
const { session } = useAuthStore()
const router = useRouter() // import { useRouter } from 'expo-router'

const handlePublier = async () => {
  if (!session) { router.push('/auth/login'); return }
  const uri = await captureRef(flaconRef, { format: 'png', quality: 0.8 })
  // Upload vers Supabase Storage
  const blob = await fetch(uri).then(r => r.blob())
  const filename = `soaps/${session.user.id}/${Date.now()}.png`
  const { data: uploadData } = await supabase.storage.from('soaps').upload(filename, blob)
  const { data: { publicUrl } } = supabase.storage.from('soaps').getPublicUrl(filename)
  router.push({ pathname: '/publication', params: { imageUrl: publicUrl, recette: JSON.stringify(recette) } })
}

// Wrapper le SVG dans ViewShot
<ViewShot ref={flaconRef}>
  <Svg ...>...</Svg>
</ViewShot>

// Bouton publication
<TouchableOpacity onPress={handlePublier} accessibilityRole="button" accessibilityLabel="Publier ce savon">
  <Text>Publier</Text>
</TouchableOpacity>
```

- [ ] **Créer app/publication.tsx**
```typescript
import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, Switch, StyleSheet } from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import type { Recette } from '@/types'

export default function PublicationScreen() {
  const { imageUrl, recette: recetteJson } = useLocalSearchParams<{ imageUrl: string; recette: string }>()
  const recette: Recette = JSON.parse(recetteJson)
  const [name, setName] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [loading, setLoading] = useState(false)
  const { session } = useAuthStore()
  const router = useRouter()

  const handlePublish = async () => {
    if (!session || !name.trim()) return
    setLoading(true)
    await supabase.from('soaps').insert({
      user_id: session.user.id,
      name: name.trim(),
      mode: recette.mode,
      ingredients: recette.ingredients,
      color: recette.color,
      shape: recette.shape,
      scent_profile: recette.scent_profile,
      target_problem: recette.target_problem,
      image_url: imageUrl,
      is_public: isPublic,
    })
    setLoading(false)
    router.replace('/')
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Publier mon savon</Text>
      <TextInput
        style={styles.input}
        placeholder="Nom de mon savon"
        value={name}
        onChangeText={setName}
        accessibilityLabel="Nom du savon"
        maxLength={50}
      />
      <View style={styles.row}>
        <Text style={styles.label}>Visible sur le feed public</Text>
        <Switch
          value={isPublic}
          onValueChange={setIsPublic}
          accessibilityLabel="Rendre ce savon public"
        />
      </View>
      <TouchableOpacity
        style={[styles.button, (!name.trim() || loading) && styles.buttonDisabled]}
        onPress={handlePublish}
        disabled={!name.trim() || loading}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>{loading ? 'Publication...' : isPublic ? 'Publier sur le feed' : 'Sauvegarder en privé'}</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24 },
  input: { borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  label: { fontSize: 16 },
  button: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
})
```

- [ ] **Créer le bucket Supabase Storage "soaps"** (dans le dashboard Supabase, Storage → New bucket → "soaps" → Public)

- [ ] **Commit**
```bash
git add components/flacon/ app/publication.tsx
git commit -m "feat: add soap publication with SVG capture and Supabase Storage upload"
```

---

## Task 8 : Feed communautaire

**Files:**
- Create: `components/communaute/SavonCard.tsx`
- Create: `components/communaute/FiltresFeed.tsx`
- Modify: `app/(tabs)/index.tsx`

- [ ] **Créer components/communaute/SavonCard.tsx**
```typescript
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import type { Soap } from '@/types'

interface Props { soap: Soap }

export function SavonCard({ soap }: Props) {
  const router = useRouter()
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/savon/${soap.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`Savon ${soap.name} par ${soap.profiles?.username}`}
    >
      <View style={[styles.preview, { backgroundColor: soap.color ?? '#F5F0E8' }]} />
      <View style={styles.info}>
        <Text style={styles.name}>{soap.name}</Text>
        <Text style={styles.author}>@{soap.profiles?.username}</Text>
        <View style={styles.meta}>
          <Text style={styles.likes}>❤️ {soap.likes_count}</Text>
          <Text style={styles.forks}>🔁 {soap.fork_count}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, marginBottom: 12, overflow: 'hidden', elevation: 2 },
  preview: { width: 80, height: 80 },
  info: { flex: 1, padding: 12 },
  name: { fontWeight: 'bold', fontSize: 16 },
  author: { color: '#888', fontSize: 12, marginTop: 2 },
  meta: { flexDirection: 'row', gap: 12, marginTop: 8 },
  likes: { fontSize: 13 },
  forks: { fontSize: 13 },
})
```

- [ ] **Implémenter app/(tabs)/index.tsx** avec FlatList + deux onglets (Tendances/Récents) + filtres + barre de recherche

```typescript
import { useState } from 'react'
import { View, TextInput, FlatList, StyleSheet } from 'react-native'
import { supabase } from '@/lib/supabase'
import { SavonCard } from '@/components/communaute/SavonCard'

export default function FeedScreen() {
  const [search, setSearch] = useState('')
  const [soaps, setSoaps] = useState([])

  const fetchSoaps = async (tab: 'tendances' | 'recents', searchTerm: string, filtres: any) => {
    let query = supabase
      .from('soaps')
      .select('*, profiles(username, avatar_url)')
      .eq('is_public', true)

    if (searchTerm) {
      query = query.or(`name.ilike.%${searchTerm}%,profiles.username.ilike.%${searchTerm}%`)
    }
    if (filtres.scent_profile) query = query.eq('scent_profile', filtres.scent_profile)
    if (filtres.target_problem) query = query.eq('target_problem', filtres.target_problem)

    query = tab === 'tendances'
      ? query.order('likes_count', { ascending: false })
      : query.order('created_at', { ascending: false })

    const { data } = await query.limit(20)
    setSoaps(data ?? [])
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Rechercher un savon ou un créateur..."
        value={search}
        onChangeText={setSearch}
        onSubmitEditing={() => fetchSoaps('tendances', search, {})}
        accessibilityLabel="Rechercher des savons"
      />
      <FlatList data={soaps} keyExtractor={i => i.id} renderItem={({ item }) => <SavonCard soap={item} />} />
    </View>
  )
}
```

- [ ] **Créer components/communaute/FiltresFeed.tsx** (panneau filtres cumulables : type peau, problème, olfactif)

- [ ] **Commit**
```bash
git add components/communaute/ app/(tabs)/index.tsx
git commit -m "feat: add community feed with filters"
```

---

## Task 9 : Détail savon + Fork + Like

**Files:**
- Create: `app/savon/[id].tsx`

- [ ] **Implémenter app/savon/[id].tsx**
```typescript
import { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { detecterAllergenes } from '@/lib/allergenes'
import { Flacon } from '@/components/flacon/Flacon'
import { useCommandeStore } from '@/store/useCommandeStore'
import type { Soap } from '@/types'

export default function SavonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [soap, setSoap] = useState<Soap | null>(null)
  const [liked, setLiked] = useState(false)
  const { session, profile } = useAuthStore()
  const { setSoap: setCommandeSoap } = useCommandeStore()
  const router = useRouter()

  useEffect(() => {
    supabase.from('soaps').select('*, profiles(username, avatar_url)').eq('id', id).single()
      .then(({ data }) => setSoap(data))
    if (session) {
      supabase.from('likes').select('user_id').eq('soap_id', id).eq('user_id', session.user.id)
        .then(({ data }) => setLiked((data?.length ?? 0) > 0))
    }
  }, [id])

  const handleLike = async () => {
    if (!session) { router.push('/auth/login'); return }
    if (liked) {
      await supabase.from('likes').delete().eq('soap_id', id).eq('user_id', session.user.id)
      await supabase.from('soaps').update({ likes_count: (soap?.likes_count ?? 1) - 1 }).eq('id', id)
      setLiked(false)
    } else {
      await supabase.from('likes').insert({ user_id: session.user.id, soap_id: id })
      await supabase.from('soaps').update({ likes_count: (soap?.likes_count ?? 0) + 1 }).eq('id', id)
      setLiked(true)
    }
  }

  const handleFork = async () => {
    if (!session) { router.push('/auth/login'); return }
    if (!soap) return
    const { data } = await supabase.from('soaps').insert({
      user_id: session.user.id,
      name: `Copie de ${soap.name}`,
      mode: soap.mode,
      ingredients: soap.ingredients,
      color: soap.color,
      shape: soap.shape,
      scent_profile: soap.scent_profile,
      target_problem: soap.target_problem,
      forked_from: soap.id,
      is_public: false,
    }).select().single()
    await supabase.from('soaps').update({ fork_count: (soap.fork_count ?? 0) + 1 }).eq('id', soap.id)
    router.push(`/savon/${data.id}`)
  }

  const handleCommander = () => {
    if (!soap) return
    setCommandeSoap(soap)
    router.push('/(tabs)/commander')
  }

  if (!soap) return null

  const allergenes = detecterAllergenes(soap.ingredients, profile?.allergies ?? [])

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.name}>{soap.name}</Text>
      <Text style={styles.author}>par @{soap.profiles?.username}</Text>
      <Flacon recette={{ ingredients: soap.ingredients, color: soap.color, shape: soap.shape, scent_profile: soap.scent_profile, target_problem: soap.target_problem, mode: soap.mode, skin_type: 'normale' }} />

      {allergenes.allergenesDangereux.length > 0 && (
        <View style={styles.dangerBanner} accessibilityRole="alert">
          <Text style={styles.dangerText}>⚠️ Contient vos allergènes : {allergenes.allergenesDangereux.join(', ')}</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Allergènes dans ce savon</Text>
      <Text style={styles.allergeneList}>{allergenes.allergenesDansRecette.join(', ') || 'Aucun'}</Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleLike} accessibilityRole="button" accessibilityLabel={liked ? 'Retirer le like' : 'Liker ce savon'}>
          <Text style={styles.actionText}>{liked ? '❤️' : '🤍'} {soap.likes_count}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={handleFork} accessibilityRole="button" accessibilityLabel="Copier cette recette">
          <Text style={styles.actionText}>🔁 Copier ({soap.fork_count})</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.primaryBtn]} onPress={handleCommander} accessibilityRole="button" accessibilityLabel="Commander ce savon">
          <Text style={styles.primaryText}>🛒 Commander</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  name: { fontSize: 24, fontWeight: 'bold' },
  author: { color: '#888', marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginTop: 16, marginBottom: 4 },
  allergeneList: { color: '#555', fontSize: 14 },
  dangerBanner: { backgroundColor: '#C0392B', borderRadius: 8, padding: 12, marginVertical: 8 },
  dangerText: { color: '#fff', fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 24, flexWrap: 'wrap' },
  actionBtn: { flex: 1, borderWidth: 1, borderColor: '#E0D8D0', borderRadius: 12, padding: 12, alignItems: 'center' },
  primaryBtn: { backgroundColor: '#8B4513', borderColor: '#8B4513' },
  actionText: { fontSize: 14 },
  primaryText: { color: '#fff', fontWeight: 'bold' },
})
```

- [ ] **Commit**
```bash
git add app/savon/
git commit -m "feat: add soap detail screen with fork and like"
```

---

## Task 10 : Profil & Mes savons

**Files:**
- Modify: `app/(tabs)/profil.tsx`
- Create: `components/communaute/ProfilHeader.tsx`

- [ ] **Implémenter app/(tabs)/profil.tsx**

Si non connecté : bouton "Se connecter" centré.

Si connecté :
- ProfilHeader (avatar, pseudo, stats)
- 3 onglets : Brouillons / Publiés / Copiés
- Actions sur chaque savon (Modifier, Publier/Dépublier, Commander, Supprimer)

- [ ] **Commit**
```bash
git add app/(tabs)/profil.tsx components/communaute/ProfilHeader.tsx
git commit -m "feat: add profile screen with soap management"
```

---

## Task 11 : Commande

**Files:**
- Modify: `app/(tabs)/commander.tsx`
- Create: `components/commande/ChoixTaille.tsx`
- Create: `components/commande/FormulaireAdresse.tsx`
- Create: `components/commande/RecapSavon.tsx`

- [ ] **Implémenter le flux complet (AuthGate → login requis)**

Étapes en stepper :
1. Récapitulatif savon (RecapSavon)
2. Taille + quantité (ChoixTaille)
3. Cadeau optionnel (case + message)
4. Adresse (FormulaireAdresse)
5. Paiement mocké → succès animé

```typescript
// Étape paiement mockée
const handlePay = async () => {
  await supabase.from('orders').insert({
    user_id: session.user.id,
    soap_id: soap.id,
    size,
    quantity,
    gift_message: isGift ? giftMessage : null,
    address,
    status: 'confirmed',
  })
  router.push('/commande-success')
}
```

- [ ] **Commit**
```bash
git add app/(tabs)/commander.tsx components/commande/
git commit -m "feat: add full order flow with mocked payment"
```

---

## Task 12 : Accessibilité & Mode sombre

**Files:**
- Create: `constants/colors.ts`
- Modify: tous les composants principaux

- [ ] **Créer constants/colors.ts** (palette WCAG AA validée)
```typescript
export const Colors = {
  light: {
    background: '#FAFAF8',
    surface: '#FFFFFF',
    primary: '#8B4513',    // contrast 5.2:1 sur blanc ✅
    text: '#1A1A1A',       // contrast 16:1 ✅
    textSecondary: '#555',  // contrast 7:1 ✅
    danger: '#C0392B',
    border: '#E0D8D0',
  },
  dark: {
    background: '#1A1510',
    surface: '#2A2018',
    primary: '#D4956A',    // contrast 4.8:1 sur fond sombre ✅
    text: '#F5F0E8',
    textSecondary: '#B0A090',
    danger: '#E74C3C',
    border: '#3A2E24',
  },
}
```

- [ ] **Ajouter `useColorScheme`** dans les composants pour switcher Light/Dark

- [ ] **Vérifier tous les `accessibilityLabel`** sur les éléments interactifs

- [ ] **Tester sur simulateur iOS** : Réglages → Accessibilité → VoiceOver

- [ ] **Commit**
```bash
git add constants/
git commit -m "feat: add dark mode and WCAG color palette"
```

---

## Task 13 : Polish & Démo

- [ ] Ajouter animations d'entrée flacon (Animated.timing fill progressif)
- [ ] Ajouter Toast feedback sur chaque action (like, fork, publication, commande)
- [ ] Tester le flux de démo de bout en bout (section 9 du PRD)
- [ ] Vérifier les erreurs (feed offline, upload raté, auth manquant)
- [ ] Préparer les données de démo dans Supabase (3-4 savons publics avec idoles)

- [ ] **Commit final**
```bash
git add .
git commit -m "feat: polish animations, toasts and demo data"
```

---

## Ordre d'exécution recommandé

```
Task 1 (Setup) → Task 2 (DB) → Task 3 (Stores) → Task 4 (Scoring TDD)
→ Task 5 (Auth + UI components) → Task 7 (Flacon SVG) → Task 6 (Questionnaire)
→ Task 6b (Mode Avancé) → Task 8 (Feed + Search) → Task 9 (Détail+Fork+Publication)
→ Task 10 (Profil) → Task 11 (Commande) → Task 12 (Accessibilité) → Task 13 (Polish)
```

**Important :** Task 7 (Flacon) doit être complétée AVANT Task 6 (Questionnaire) car `creer.tsx` importe `<Flacon>`.

Tasks 8, 9, 10 peuvent être parallélisées après Task 7.
