# StepForme Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer le layout emoji/texte de `StepForme` par des cartes photo identiques à `StepZone`.

**Architecture:** Un seul fichier modifié — `StepForme.tsx`. La structure calque exactement `StepZone.tsx` : grille 2×2, placeholder coloré en `absoluteFillObject` à la place de l'image, gradient brun en bas, label blanc, checkmark sur sélection. Aucune nouvelle dépendance.

**Tech Stack:** React Native, `expo-linear-gradient`, `@expo/vector-icons` (Ionicons), `Dimensions`

---

### Task 1: Réécrire StepForme.tsx

**Files:**
- Modify: `components/configurateur/steps/StepForme.tsx`

- [ ] **Step 1: Remplacer le contenu complet du fichier**

```tsx
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { SoapShape } from '@/types'

interface Props { onSelect: (shape: SoapShape) => void; selected?: SoapShape | null }

const { width } = Dimensions.get('window')
const CARD_SIZE = (width - 24 * 2 - 20) / 2

const OPTIONS: { value: SoapShape; label: string }[] = [
  { value: 'rectangle', label: 'Rectangle arrondi' },
  { value: 'ovale',     label: 'Ovale' },
  { value: 'rond',      label: 'Rond' },
  { value: 'coeur',     label: 'Cœur' },
]

export function StepForme({ onSelect, selected }: Props) {
  const colors = useColors()
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.primary }]}>Forme du savon</Text>
      <View style={styles.grid}>
        {OPTIONS.map(opt => {
          const isSelected = selected === opt.value
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.card,
                { width: CARD_SIZE, height: CARD_SIZE * 1.25 },
                isSelected && { borderWidth: 2, borderColor: colors.primary },
              ]}
              onPress={() => onSelect(opt.value)}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
            >
              {/* Placeholder — remplacer par <Image> quand les assets sont disponibles */}
              <View style={[StyleSheet.absoluteFillObject, { backgroundColor: colors.accent }]} />

              {/* Gradient overlay */}
              <LinearGradient
                colors={['rgba(108,47,0,0)', 'rgba(108,47,0,0.6)']}
                start={{ x: 0, y: 0.4 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />

              {/* Label */}
              <Text style={styles.shapeLabel}>{opt.label}</Text>

              {/* Checkmark */}
              {isSelected && (
                <View style={[styles.checkmark, { backgroundColor: colors.primary }]}>
                  <Ionicons name="checkmark-circle" size={25} color="#fff" />
                </View>
              )}
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 36,
    textAlign: 'center',
    marginBottom: 24,
    letterSpacing: -0.9,
    lineHeight: 45,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  card: {
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  shapeLabel: {
    fontFamily: Fonts.headingSemiBold,
    fontSize: 18,
    color: '#ffffff',
    position: 'absolute',
    left: 16,
    bottom: 15,
  },
  checkmark: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
```

- [ ] **Step 2: Vérifier visuellement dans l'app**

Lance l'app et navigue jusqu'à l'étape Forme (savon solide). Vérifier :
- Grille 2×2 de cartes portrait avec fond coloré
- Gradient brun en bas de chaque carte
- Label blanc en bas à gauche
- Tap → checkmark + bordure primaire sur la carte
- Le bouton "Continuer" apparaît après sélection

- [ ] **Step 3: Commit**

```bash
git add components/configurateur/steps/StepForme.tsx
git commit -m "feat: redesign StepForme with photo-card layout matching StepZone"
```

---

## Branchement des images (futur)

Quand les assets seront disponibles, dans chaque carte remplacer :

```tsx
{/* Placeholder */}
<View style={[StyleSheet.absoluteFillObject, { backgroundColor: colors.accent }]} />
```

par :

```tsx
<Image
  source={IMAGES[opt.value]}
  style={StyleSheet.absoluteFillObject}
  resizeMode="cover"
/>
```

Et ajouter en haut du fichier :

```tsx
import { Image } from 'react-native'

const IMAGES: Record<SoapShape, any> = {
  rectangle: require('../../../assets/images/forme-rectangle.png'),
  ovale:     require('../../../assets/images/forme-ovale.png'),
  rond:      require('../../../assets/images/forme-rond.png'),
  coeur:     require('../../../assets/images/forme-coeur.png'),
  bouteille_pompe: require('../../../assets/images/savon-liquide.png'),
}
```
