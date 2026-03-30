# AI Soap Image Generation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Générer automatiquement une image via Pollinations.ai à la sauvegarde d'un savon et l'enregistrer comme `image_url` dans Supabase.

**Architecture:** On ajoute `buildSoapImageUrl(recette, soapName)` dans `lib/image.ts` qui construit une URL Pollinations à partir des ingrédients, du format et du profil olfactif. Cette URL est ensuite insérée dans le champ `image_url` lors de la création du savon dans `creer.tsx`. Aucun upload, aucune attente — l'image est générée par Pollinations au premier affichage.

**Tech Stack:** TypeScript, Pollinations.ai (HTTP public, sans clé), Supabase, Expo Router

---

## Fichiers modifiés

- Modify: `lib/image.ts` — ajout de `buildSoapImageUrl` + `hashCode` (privée)
- Modify: `app/(tabs)/creer.tsx` — import + appel dans `handleCommander` et `handlePartager`

---

### Task 1 : Ajouter `buildSoapImageUrl` dans `lib/image.ts`

**Files:**
- Modify: `lib/image.ts`

**Contexte :** Le fichier contient déjà `optimizeImageUrl`. On y ajoute deux fonctions :
- `hashCode` (privée) : dérive un seed entier stable depuis une string
- `buildSoapImageUrl` (exportée) : construit l'URL Pollinations depuis une `Recette`

**Types disponibles :**
- `Recette` importé depuis `@/types` : `{ ingredients: RecetteIngredient[], format: SoapFormat, scent_profile: ScentProfile, ... }`
- `RecetteIngredient` : `{ ingredient: { name: string }, pct: number }`
- `SoapFormat` : `'solide' | 'liquide'`
- `ScentProfile` : `'boise' | 'floral' | 'fruite' | 'frais' | 'neutre'`

- [ ] **Step 1 : Ajouter l'import du type `Recette` en haut de `lib/image.ts`**

```ts
import type { Recette } from '@/types'
```

- [ ] **Step 2 : Ajouter `hashCode` et `buildSoapImageUrl` à la fin de `lib/image.ts`**

```ts
function hashCode(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(31, h) + s.charCodeAt(i) | 0
  }
  return Math.abs(h)
}

const SCENT_EN: Record<string, string> = {
  floral: 'floral',
  frais: 'fresh',
  boise: 'woody',
  fruite: 'fruity',
  neutre: 'natural',
}

export function buildSoapImageUrl(recette: Recette, soapName: string): string {
  const top3 = [...recette.ingredients]
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 3)
    .map(i => i.ingredient.name)
    .join(', ')

  const format = recette.format === 'liquide' ? 'liquid soap' : 'bar soap'
  const scent = SCENT_EN[recette.scent_profile] ?? 'natural'

  const prompt = `handmade artisan ${format}, ${top3}, ${scent} fragrance, luxury cosmetic product photography, soft natural lighting, clean white background, high quality`
  const encoded = encodeURIComponent(prompt)
  const seed = hashCode(soapName)

  return `https://image.pollinations.ai/prompt/${encoded}?width=600&height=600&nologo=true&seed=${seed}`
}
```

- [ ] **Step 3 : Vérifier la syntaxe TypeScript**

Lire le fichier final et vérifier visuellement qu'il n'y a pas d'erreur de syntaxe.

- [ ] **Step 4 : Commit**

```bash
git add lib/image.ts
git commit -m "feat: add buildSoapImageUrl using Pollinations.ai for AI soap image generation"
```

---

### Task 2 : Utiliser `buildSoapImageUrl` dans `creer.tsx`

**Files:**
- Modify: `app/(tabs)/creer.tsx`

**Contexte :** Deux fonctions dans `creer.tsx` créent un savon :
- `handleCommander` (~ligne 168) : insert direct dans Supabase, actuellement sans `image_url`
- `handlePartager` (~ligne 194) : navigue vers `/publication` avec `recette` en param, sans `imageUrl`

`publication.tsx` lit déjà `imageUrl` via `useLocalSearchParams` et l'insère dans `image_url` — **aucune modification nécessaire** sur ce fichier.

- [ ] **Step 1 : Ajouter l'import de `buildSoapImageUrl` dans `creer.tsx`**

Trouver la ligne qui importe depuis `@/lib/image` ou, si elle n'existe pas, ajouter après les autres imports de `@/lib/` :

```ts
import { buildSoapImageUrl } from '@/lib/image'
```

(Note : si `optimizeImageUrl` est déjà importé depuis `@/lib/image`, ajoute `buildSoapImageUrl` à ce même import.)

- [ ] **Step 2 : Générer l'URL dans `handleCommander` et l'ajouter au payload Supabase**

Dans `handleCommander`, avant la ligne `const { data, error } = await supabase.from('soaps').insert({`, ajouter :

```ts
const imageUrl = buildSoapImageUrl(recette, soapName || 'Mon savon')
```

Puis dans le payload de l'insert, ajouter le champ `image_url` :

```ts
image_url: imageUrl,
```

Le payload complet ressemble à :

```ts
const { data, error } = await supabase.from('soaps').insert({
  user_id: session.user.id,
  name: soapName || 'Mon savon',
  mode: recette.mode,
  format: recette.format,
  body_zone: recette.body_zone,
  ingredients: recette.ingredients,
  color: recette.color,
  shape: recette.shape,
  scent_profile: recette.scent_profile,
  target_problem: recette.target_problem,
  texture: recette.texture,
  mousse: recette.mousse,
  is_public: false,
  image_url: imageUrl,
}).select('*').single()
```

- [ ] **Step 3 : Générer l'URL dans `handlePartager` et la passer en param**

Dans `handlePartager`, remplacer :

```ts
const handlePartager = async () => {
  if (!recette || recette.ingredients.length === 0) return
  router.push({ pathname: '/publication', params: { recette: JSON.stringify(recette), soapName: soapName || 'Mon savon' } })
}
```

par :

```ts
const handlePartager = async () => {
  if (!recette || recette.ingredients.length === 0) return
  const imageUrl = buildSoapImageUrl(recette, soapName || 'Mon savon')
  router.push({ pathname: '/publication', params: { recette: JSON.stringify(recette), soapName: soapName || 'Mon savon', imageUrl } })
}
```

- [ ] **Step 4 : Vérifier la syntaxe TypeScript**

Lire le fichier final et vérifier visuellement qu'il n'y a pas d'erreur de syntaxe.

- [ ] **Step 5 : Commit**

```bash
git add "app/(tabs)/creer.tsx"
git commit -m "feat: generate AI image URL on soap save (handleCommander + handlePartager)"
```
