# Seed Data — Faux utilisateurs et savons
**Date :** 2026-03-27
**Statut :** Approuvé

---

## Contexte

Alimenter la BDD Supabase avec des données réalistes pour :
- **Démo / présentation** : feed communautaire visuellement riche avec de vrais savons variés
- **Tests de développement** : couvrir tous les écrans, flux, zones, formats

---

## Architecture — deux migrations SQL

### `004_update_ingredients.sql`
Met à jour la table `ingredients` existante pour couvrir le nouveau flux wizard 9 étapes.

### `005_seed_users_soaps.sql`
Insère 15 faux utilisateurs + 65 savons publics directement via le SQL editor Supabase (service_role, bypass RLS).

---

## Migration 004 — Mise à jour des ingrédients

### Nouveaux ingrédients (~18 entrées)

#### Tensioactifs (catégorie `tensioactif`) — pour savons liquides et moussants
| Nom | INCI | Rôle |
|---|---|---|
| SCI (Sodium Cocoyl Isethionate) | Sodium Cocoyl Isethionate | Très moussant, doux |
| SLSA (Sodium Lauryl Sulfoacetate) | Sodium Lauryl Sulfoacetate | Moussant vif |
| Coco-Glucoside | Coco-Glucoside | Moussant doux, origine végétale |
| Décyl Glucoside | Decyl Glucoside | Très doux, cheveux sensibles |

#### Actifs cheveux (catégorie `actif`)
| Nom | INCI | Rôle |
|---|---|---|
| Protéines de soie | Hydrolyzed Silk | Répare, brillance, frisottis |
| Panthénol (Pro-Vit B5) | Panthenol | Hydrate, renforce, volume |
| Extrait de romarin | Rosmarinus Officinalis Leaf Extract | Anti-chute, stimulant |
| Extrait d'ortie | Urtica Dioica Leaf Extract | Anti-pellicules, purifiant |
| Extrait de quinine | Cinchona Succirubra Bark Extract | Anti-chute |
| Huile de nigelle | Nigella Sativa Seed Oil | Anti-pellicules, anti-inflammatoire |

#### Colorants (catégorie `colorant`)
| Nom | INCI | Couleur |
|---|---|---|
| Oxyde de fer rouge | Iron Oxides (CI 77491) | #C0392B |
| Oxyde de fer jaune | Iron Oxides (CI 77492) | #E8A020 |
| Dioxyde de titane | Titanium Dioxide (CI 77891) | #FFFFFF |
| Indigo en poudre | Indigofera Tinctoria Leaf Powder | #2C3E7A |
| Spiruline | Arthrospira Platensis Powder | #2D7A4F |

### Mises à jour `good_for` sur ingrédients existants

| Ingrédient | Valeurs ajoutées |
|---|---|
| Argile verte | `pellicules`, `cheveux_gras`, `exces_sebum`, `pores_dilates`, `points_noirs` |
| Argile blanche | `sensibilite`, `rougeurs`, `irritations` |
| Argile rose | `teint_terne`, `rougeurs` |
| Huile de jojoba | `cheveux_gras`, `pellicules`, `exces_sebum`, `points_noirs` |
| Huile d'argan | `abimes`, `colores`, `frises`, `anti_jaunissement` |
| Beurre de karité | `frises`, `boucles`, `afro`, `colores`, `abimes` |
| Aloe vera | `colores`, `abimes`, `cicatrices`, `sensibilite`, `rougeurs` |
| Calendula | `rougeurs`, `sensibilite`, `irritations`, `cicatrices` |
| HE Tea Tree | `pellicules`, `exces_sebum`, `pores_dilates`, `points_noirs` |
| HE Lavande | `rougeurs`, `cicatrices`, `sensibilite`, `abimes` |
| Miel | `taches`, `teint_terne`, `cicatrices` |
| Huile d'olive | `cicatrices`, `taches` |
| Avoine colloïdale | `rougeurs`, `irritations` |
| Charbon actif | `teint_terne`, `pores_dilates`, `points_noirs` |

### Nouvelles propriétés pour le scoring mousse
- SCI, SLSA → `properties: ['tres_moussant', 'lavant', 'moussant']`
- Coco-Glucoside → `properties: ['moussant', 'doux', 'lavant']`
- Décyl Glucoside → `properties: ['peu_moussant', 'doux', 'apaisant']`

---

## Migration 005 — Utilisateurs et savons

### Stratégie d'insertion des utilisateurs

Insertion directe dans `auth.users` via le SQL editor Supabase (service_role). Les profils sont insérés ensuite dans `profiles`. Pas de vrai login possible avec ces comptes (pas de hash bcrypt valide) — c'est uniquement pour le feed.

### 15 profils utilisateurs

Emails de `user01@savon.demo` à `user15@savon.demo`, pseudos variés, types de peau et allergies diversifiés :

| Username | Skin type | Allergies |
|---|---|---|
| savon_naturo | sensible | linalool |
| la_mousse | normale | — |
| kariteQueen | seche | amande |
| zero_dechet | mixte | — |
| peau_zen | sensible | propolis |
| huiles_et_moi | grasse | — |
| barre_solide | normale | gluten |
| savonette_pro | seche | asteraceae |
| fleur_de_soie | sensible | — |
| le_chimiste | mixte | terpinene |
| coco_mousse | grasse | — |
| argile_verde | mixte | — |
| soin_cheveux | normale | — |
| fresh_bar | grasse | — |
| douceur_mains | seche | amande |

### 65 savons publics

Distribution :
- **Zones :** ~20 visage, ~20 corps, ~10 mains, ~15 cheveux
- **Formats :** ~45 solides, ~20 liquides
- **Formes :** rectangle (15), ovale (12), cœur (10), rond (8), bouteille_pompe (20)
- **Parfums :** boisé (12), floral (14), frais (13), fruité (13), neutre (13)
- **fork_count :** 0–25 (distribution réaliste, quelques hits à 20+)
- **Forks :** ~15 savons ont un `forked_from` non null (simule la copie communautaire)

Chaque savon a des ingrédients JSONB cohérents avec sa zone/format, tirés des ingrédients existants (format: `[{ "ingredient": {...}, "pct": X }]`).

---

## Contraintes techniques

- Les UUIDs des `auth.users` sont générés avec `gen_random_uuid()` et réutilisés dans `profiles` et `soaps`
- RLS bypassé côté service_role dans le SQL editor — pas besoin de désactiver les policies
- Les savons ont `is_public = true` pour apparaître dans le feed
- `likes_count` mis à 0 (système de likes supprimé dans le nouveau flow)
- Les ingrédients dans `soaps.ingredients` (JSONB) reproduisent la structure `RecetteIngredient[]` attendue par le front. Format exact :
  ```json
  [{ "ingredient": { "id": "...", "name": "Huile de coco", "color_hex": "#FFF8E7", ... }, "pct": 35.0 }]
  ```
  L'objet `ingredient` doit contenir tous les champs du type `Ingredient` (id, name, inci_name, category, good_for, etc.)

---

## Fichiers à créer

| Fichier | Action |
|---|---|
| `supabase/migrations/004_update_ingredients.sql` | Nouveaux ingrédients + UPDATE good_for |
| `supabase/migrations/005_seed_users_soaps.sql` | 15 users auth + profiles + 65 savons |
