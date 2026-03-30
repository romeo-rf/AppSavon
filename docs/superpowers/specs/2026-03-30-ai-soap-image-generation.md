# Spec — Génération d'image IA à la création de savon

**Date :** 2026-03-30
**Scope :** `lib/image.ts`, `app/(tabs)/creer.tsx`

---

## Objectif

À la sauvegarde d'un savon (commander ou partager), générer automatiquement une image via Pollinations.ai et l'enregistrer comme `image_url` dans Supabase. L'image est basée sur les ingrédients, le format et le profil olfactif du savon.

---

## Approche technique — Pollinations.ai URL directe

Pollinations.ai expose un endpoint HTTP public sans clé API :

```
https://image.pollinations.ai/prompt/{PROMPT}?width=600&height=600&nologo=true&seed={SEED}
```

- L'URL **est** la référence permanente de l'image : au premier accès, Pollinations génère l'image et la sert ; les accès suivants utilisent leur cache.
- `expo-image` gère le chargement et le cache local automatiquement.
- Aucun upload Supabase Storage nécessaire.
- Le `seed` est dérivé du nom du savon pour que le même savon produise toujours la même image.

---

## 1. Fonction `buildSoapImageUrl` — `lib/image.ts`

### Signature

```ts
export function buildSoapImageUrl(recette: Recette, soapName: string): string
```

### Construction du prompt

**Top 3 ingrédients** (triés par `pct` décroissant, noms en anglais via mapping) :
```ts
const top3 = [...recette.ingredients]
  .sort((a, b) => b.pct - a.pct)
  .slice(0, 3)
  .map(i => i.ingredient.name)
  .join(', ')
```

**Format** :
- `'pain'` → `'bar soap'`
- `'liquide'` → `'liquid soap'`

**Profil olfactif** (`scent_profile`) → mot anglais :

| Valeur | Traduction |
|---|---|
| `'floral'` | `'floral'` |
| `'frais'` | `'fresh'` |
| `'boise'` | `'woody'` |
| `'fruite'` | `'fruity'` |
| `'epice'` | `'spiced'` |
| `'gourmand'` | `'gourmand'` |
| autres | `'natural'` |

**Prompt final** :
```
handmade artisan {format}, {top3}, {scent} fragrance, luxury cosmetic product photography, soft natural lighting, clean white background, high quality
```

**Seed** : `hashCode(soapName)` — fonction qui mappe une string sur un entier stable :
```ts
function hashCode(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(31, h) + s.charCodeAt(i) | 0
  }
  return Math.abs(h)
}
```

**URL finale** :
```ts
const encoded = encodeURIComponent(prompt)
const seed = hashCode(soapName)
return `https://image.pollinations.ai/prompt/${encoded}?width=600&height=600&nologo=true&seed=${seed}`
```

---

## 2. `handleCommander` — `app/(tabs)/creer.tsx`

Avant l'insert Supabase, générer l'URL :

```ts
const imageUrl = buildSoapImageUrl(recette, soapName || 'Mon savon')
```

Ajouter au payload de l'insert :
```ts
image_url: imageUrl,
```

---

## 3. `handlePartager` — `app/(tabs)/creer.tsx`

Générer l'URL et la passer en param à `/publication` :

```ts
const imageUrl = buildSoapImageUrl(recette, soapName || 'Mon savon')
router.push({
  pathname: '/publication',
  params: { recette: JSON.stringify(recette), soapName: soapName || 'Mon savon', imageUrl },
})
```

`publication.tsx` utilise déjà `imageUrl` via `useLocalSearchParams` et l'insère dans `image_url` — **aucune modification nécessaire** sur ce fichier.

---

## Fichiers impactés

| Fichier | Changement |
|---|---|
| `lib/image.ts` | Ajout de `buildSoapImageUrl` + `hashCode` (privé) |
| `app/(tabs)/creer.tsx` | `handleCommander` + `handlePartager` |

## Hors scope

- Upload vers Supabase Storage
- Régénération manuelle depuis la fiche savon
- Mise à jour des savons existants sans image
