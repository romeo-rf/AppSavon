# Spec — Redesign étape finale (flacon)

**Date :** 2026-03-30
**Statut :** Approuvée

---

## Contexte

L'étape `flacon` est la dernière du wizard de création de savon. Elle souffre de trois problèmes :

1. **Pas de moment "wow"** — le flacon SVG flotte sur fond blanc sans hiérarchie visuelle.
2. **UX confuse** — nommer le savon, voir la composition, commander et partager sont tous au même niveau d'importance.
3. **Image IA absente** — `buildSoapImageUrl` est appelé à la sauvegarde mais l'image Pollinations n'est jamais affichée à l'utilisateur.

## Approche retenue

**Hero + Scroll léger.** Hiérarchie claire en quatre sections empilées, CTA sticky en bas.

---

## Layout général

```
┌─────────────────────────────────┐
│  WizardHeader (back / cancel)   │
├─────────────────────────────────┤
│  [HERO]  fond coloré recette    │
│     flacon SVG centré           │
│     nom éditable en overlay bas │
│     badge zone en dessous       │
├─────────────────────────────────┤
│  [APERÇU IA]                    │
│     image Pollinations          │
├─────────────────────────────────┤
│  [COMPOSITION]                  │
│     3 ingrédients principaux    │
│     + X autres (expand inline)  │
│     bouton "Modifier" discret   │
├─────────────────────────────────┤
│  [PARTAGER]  bouton outline     │
│  spacer (120px)                 │
└─────────────────────────────────┘
│  [COMMANDER]  sticky CTA        │
└─────────────────────────────────┘
```

---

## Section 1 — Hero

- Conteneur pleine largeur, hauteur fixe (~320px) avec `overflow: hidden` et `borderBottomLeftRadius / borderBottomRightRadius: 32`
- Fond : `recette.color` (hex dérivé des ingrédients), opacité 0.15 sur `colors.surface` — effet pastel cohérent avec le thème de l'app
- Flacon SVG : centré horizontalement, dimensions inchangées (`CONTAINER_W = width * 0.55`)
- **Nom du savon** : `TextInput` positionné en absolute en bas du hero, fond `rgba(0,0,0,0.35)` arrondi, texte blanc, `fontSize: 20`, `fontFamily: Fonts.bodySemiBold`
- **Badge zone** : affiché juste sous le hero (pas à l'intérieur), style inchangé
- `AlerteAllergene` reste juste après le badge zone si nécessaire

## Section 2 — Aperçu IA

- Carte `marginHorizontal: 20`, `borderRadius: 16`, `overflow: hidden`
- Titre **"Aperçu de votre savon"** `fontSize: 15`, `fontFamily: Fonts.bodySemiBold`, `paddingHorizontal: 16`, `paddingTop: 14`, `paddingBottom: 10`
- Image : `<Image source={{ uri: buildSoapImageUrl(recette, soapName) }}` style `width: '100%'`, `height: 180`, `resizeMode: 'cover'`
- **État chargement** : `ActivityIndicator` centré sur fond `colors.accent` (`height: 180`) pendant le chargement
- **Échec silencieux** : si l'image ne charge pas, la carte entière se masque (`display: none`) — pas de message d'erreur
- Implémentation : état local `imageLoaded: boolean`, `imageError: boolean`; `onLoad` → `imageLoaded = true`, `onError` → `imageError = true`

## Section 3 — Composition condensée

- Carte `marginHorizontal: 20`, `borderRadius: 16`, `borderWidth: 1`, `borderColor: colors.border`, `padding: 16`
- Header de carte : titre **"Composition"** à gauche + bouton texte **"Modifier"** (`color: colors.primary`, `fontSize: 13`) à droite → ouvre le `BottomSheetIngredients` existant
- Liste : les ingrédients triés par `pct` décroissant
  - Par défaut : affiche les 3 premiers
  - Si `ingredients.length > 3` : affiche un lien **"+ {n} autres"** (`color: colors.primary`) qui toggle `expanded` (état local boolean)
  - En mode expanded : tous les ingrédients sont visibles, lien change en **"Voir moins"**
- Chaque ligne : dot coloré (`color_hex`), nom, pourcentage — style identique à l'actuel
- Bouton **"+ Ajouter un ingrédient"** en bas de carte, style inchangé
- **Supprimé :** les chips format/texture/mousse (row séparée dans le scroll actuel)

## Section 4 — Actions

- Bouton **"Partager"** : outline, `borderColor: colors.primary`, `borderWidth: 2`, `borderRadius: 14`, `paddingVertical: 14`, texte `color: colors.primary`, `fontSize: 16`, `fontWeight: bold`
- Placé dans le scroll (pas sticky), `marginHorizontal: 20`, `marginBottom: 12`
- Désactivé si `recette.ingredients.length === 0` (même logique qu'actuellement)
- Spacer `height: 120` sous le bouton pour dégager le CTA sticky
- **CTA sticky "Commander"** : inchangé (`PrimaryButton`, `disabled` si saving ou recette vide)

---

## Composants modifiés

| Fichier | Nature de la modification |
|---|---|
| `app/(tabs)/creer.tsx` | Restructurer le rendu du step `flacon` : extraire les 4 sections, supprimer les chips, intégrer l'image IA |
| `components/flacon/Flacon.tsx` | Supprimer le `TextInput` / `Text` nom du composant Flacon — le nom est désormais géré par le hero dans `creer.tsx`. Flacon reçoit `readonly` et n'affiche plus le nom ni le badge zone (ces éléments remontent dans `creer.tsx`). |

## Composants inchangés

- `BottomSheetIngredients` — appelé via le bouton "Modifier", aucun changement
- `PrimaryButton` — CTA sticky inchangé
- `WizardHeader` — inchangé
- `buildSoapImageUrl` — inchangé, appelé au rendu de la section Aperçu IA
- Logique `handleCommander` / `handlePartager` — inchangée

---

## Points d'attention

- L'image Pollinations charge de manière asynchrone via réseau. Ne pas bloquer le rendu.
- Le `TextInput` nom dans le hero overlay doit rester accessible (contraste suffisant sur tous les fonds colorés).
- `recette.color` peut être `undefined` si la recette est vide — fallback sur `colors.accent`.
