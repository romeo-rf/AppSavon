# Wizard Confirmation Button Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer l'auto-avancement immédiat du wizard de création de savon par une sélection buffée + bouton "Continuer" explicite.

**Architecture:** Ajouter un état `pendingValue: any | null` dans `creer.tsx`. Chaque handler de step pose la valeur dans `pendingValue` sans appeler `goTo`. Un `PrimaryButton` "Continuer" sticky apparaît quand `pendingValue !== null` (sauf sur `flacon`). Un `handleConfirm` dispatch selon le step courant appelle la vraie logique + `goTo`. Trois steps (`StepPeau`, `StepProbleme`, `StepForme`) n'ont pas encore de prop `selected` — il faut les ajouter pour le highlight visuel.

**Tech Stack:** React Native, Expo Router, Zustand, TypeScript

---

### Task 1 : Ajouter `selected` à StepPeau

**Files:**
- Modify: `components/configurateur/steps/StepPeau.tsx`

- [ ] **Step 1 : Ajouter `selected` à l'interface Props et appliquer le highlight**

Remplacer :
```tsx
interface Props {
  zone: BodyZone
  onSelect: (skinType: SkinType | SkinTypeCheveux) => void
}
```
Par :
```tsx
interface Props {
  zone: BodyZone
  onSelect: (skinType: SkinType | SkinTypeCheveux) => void
  selected?: SkinType | SkinTypeCheveux | null
}
```

Mettre à jour la signature de la fonction :
```tsx
export function StepPeau({ zone, onSelect, selected }: Props) {
```

Dans la grille 2×2, remplacer le `TouchableOpacity` de chaque card pour ajouter le highlight :
```tsx
<TouchableOpacity
  key={opt.value}
  style={[
    styles.card,
    { backgroundColor: colors.border },
    selected === opt.value && { borderWidth: 2, borderColor: colors.primary },
  ]}
  onPress={() => onSelect(opt.value as any)}
  activeOpacity={0.85}
  accessibilityRole="button"
  accessibilityLabel={opt.label}
>
```

Pour la featured card (Normale), remplacer le `TouchableOpacity` :
```tsx
<TouchableOpacity
  style={[
    styles.featuredCard,
    { backgroundColor: colors.border },
    selected === featured.value && { borderWidth: 2, borderColor: colors.primary },
  ]}
  onPress={() => onSelect(featured.value as any)}
  activeOpacity={0.85}
  accessibilityRole="button"
  accessibilityLabel={featured.label}
>
```

Pour les pills cheveux, remplacer le `TouchableOpacity` :
```tsx
<TouchableOpacity
  key={opt.value}
  style={[
    styles.pill,
    { backgroundColor: colors.filterPillInactive },
    selected === opt.value && { backgroundColor: colors.primary + '20', borderWidth: 1, borderColor: colors.primary },
  ]}
  onPress={() => onSelect(opt.value as any)}
  accessibilityRole="button"
  accessibilityLabel={opt.label}
  activeOpacity={0.75}
>
```

- [ ] **Step 2 : Commit**

```bash
git add components/configurateur/steps/StepPeau.tsx
git commit -m "feat: add selected prop to StepPeau for highlight"
```

---

### Task 2 : Ajouter `selected` à StepProbleme

**Files:**
- Modify: `components/configurateur/steps/StepProbleme.tsx`

- [ ] **Step 1 : Ajouter `selected` à l'interface Props**

Remplacer :
```tsx
interface Props { zone: BodyZone; onSelect: (problem: Problem) => void }
```
Par :
```tsx
interface Props { zone: BodyZone; onSelect: (problem: Problem) => void; selected?: Problem | null }
```

Mettre à jour la signature :
```tsx
export function StepProbleme({ zone, onSelect, selected }: Props) {
```

- [ ] **Step 2 : Appliquer le highlight sur les cartes régulières**

Dans le `.map` des cartes régulières, remplacer le `TouchableOpacity` :
```tsx
<TouchableOpacity
  key={opt.value}
  style={[
    styles.card,
    { backgroundColor: colors.surface, shadowColor: colors.text },
    selected === opt.value && { borderColor: colors.primary, borderWidth: 2 },
  ]}
  onPress={() => onSelect(opt.value)}
  activeOpacity={0.75}
  accessibilityRole="button"
  accessibilityLabel={opt.label}
>
```

Pour la carte "Aucun" :
```tsx
<TouchableOpacity
  style={[
    styles.cardAucun,
    { borderColor: selected === aucun.value ? colors.primary : colors.border },
  ]}
  onPress={() => onSelect(aucun.value)}
  activeOpacity={0.75}
  accessibilityRole="button"
  accessibilityLabel="Aucun problème particulier"
>
```

- [ ] **Step 3 : Commit**

```bash
git add components/configurateur/steps/StepProbleme.tsx
git commit -m "feat: add selected prop to StepProbleme for highlight"
```

---

### Task 3 : Ajouter `selected` à StepForme

**Files:**
- Modify: `components/configurateur/steps/StepForme.tsx`

- [ ] **Step 1 : Ajouter `selected` à Props et au highlight**

Remplacer :
```tsx
interface Props { onSelect: (shape: SoapShape) => void }
```
Par :
```tsx
interface Props { onSelect: (shape: SoapShape) => void; selected?: SoapShape | null }
```

Mettre à jour la signature :
```tsx
export function StepForme({ onSelect, selected }: Props) {
```

Dans le `.map`, remplacer le `TouchableOpacity` :
```tsx
<TouchableOpacity
  key={opt.value}
  style={[
    styles.card,
    {
      backgroundColor: colors.surface,
      borderColor: selected === opt.value ? colors.primary : colors.border,
      shadowColor: colors.text,
    },
    selected === opt.value && { borderWidth: 2 },
  ]}
  onPress={() => onSelect(opt.value)}
  accessibilityRole="button"
  accessibilityLabel={`${opt.label} — ${opt.desc}`}
  activeOpacity={0.8}
>
```

- [ ] **Step 2 : Commit**

```bash
git add components/configurateur/steps/StepForme.tsx
git commit -m "feat: add selected prop to StepForme for highlight"
```

---

### Task 4 : Refactorer creer.tsx — pendingValue + handleConfirm + bouton Continuer

**Files:**
- Modify: `app/(tabs)/creer.tsx`

- [ ] **Step 1 : Ajouter l'état pendingValue**

Après la ligne `const [saving, setSaving] = useState(false)`, ajouter :
```tsx
const [pendingValue, setPendingValue] = useState<any>(null)
```

- [ ] **Step 2 : Modifier goTo pour reset pendingValue**

Remplacer la fonction `goTo` :
```tsx
const goTo = (next: WizardStep) => {
  setPendingValue(null)
  Animated.sequence([
    Animated.timing(fadeAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
    Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
  ]).start()
  setStep(next)
}
```

- [ ] **Step 3 : Simplifier chaque handler de step pour ne faire que setPendingValue**

Remplacer les 7 handlers auto-advance :
```tsx
const handleFormat = (f: SoapFormat) => setPendingValue(f)
const handleZone = (z: BodyZone) => setPendingValue(z)
const handlePeau = (skinType: SkinType | SkinTypeCheveux) => setPendingValue(skinType)
const handleProbleme = (problem: Problem) => setPendingValue(problem)
const handleTexture = (texture: Texture) => setPendingValue(texture)
const handleMousse = (mousse: Mousse) => setPendingValue(mousse)
const handleForme = (shape: SoapShape) => setPendingValue(shape)
```

- [ ] **Step 4 : Ajouter handleConfirm**

Après les handlers, ajouter :
```tsx
const handleConfirm = () => {
  if (pendingValue === null) return
  switch (step) {
    case 'format': {
      const f = pendingValue as SoapFormat
      setFormat(f)
      const shape: SoapShape = f === 'liquide' ? 'bouteille_pompe' : 'rectangle'
      initRecette(f, shape)
      goTo('zone')
      break
    }
    case 'zone': {
      const z = pendingValue as BodyZone
      setZone(z)
      if (recette) setRecette({ ...recette, body_zone: z })
      goTo('peau')
      break
    }
    case 'peau': {
      if (recette) setRecette({ ...recette, skin_type: pendingValue })
      goTo('probleme')
      break
    }
    case 'probleme': {
      if (recette) setRecette({ ...recette, target_problem: pendingValue })
      goTo('texture')
      break
    }
    case 'texture': {
      setTexture(pendingValue)
      goTo('mousse')
      break
    }
    case 'mousse': {
      setMousse(pendingValue)
      if (format === 'liquide') {
        generateAndPour()
        goTo('flacon')
      } else {
        goTo('forme')
      }
      break
    }
    case 'forme': {
      const shape = pendingValue as SoapShape
      if (recette) setRecette({ ...recette, shape })
      generateAndPour(shape)
      goTo('flacon')
      break
    }
  }
}
```

- [ ] **Step 5 : Mettre à jour le rendu des steps pour passer selected={pendingValue}**

Remplacer le bloc `{/* Step content */}` dans le JSX :
```tsx
{step === 'format' && <StepFormat onSelect={handleFormat} selected={pendingValue} />}
{step === 'zone' && <StepZone onSelect={handleZone} selected={pendingValue} />}
{step === 'peau' && zone && <StepPeau zone={zone} onSelect={handlePeau} selected={pendingValue} />}
{step === 'probleme' && zone && <StepProbleme zone={zone} onSelect={handleProbleme} selected={pendingValue} />}
{step === 'texture' && <StepTexture onSelect={handleTexture} selected={pendingValue} />}
{step === 'mousse' && <StepMousse onSelect={handleMousse} selected={pendingValue} />}
{step === 'forme' && <StepForme onSelect={handleForme} selected={pendingValue} />}
```

- [ ] **Step 6 : Ajouter le bouton Continuer sticky**

Remplacer la variable `const showStickyButton = step === 'flacon'` et le bloc du bouton sticky :

```tsx
const showStickyButton = step === 'flacon'
const showContinuerButton = step !== 'flacon' && pendingValue !== null
```

Remplacer le bloc JSX du bouton sticky (après `</Animated.View>`) — garder le bouton "Commander" existant et ajouter le bouton "Continuer" :
```tsx
{showStickyButton && (
  <View style={[styles.stickyButtonContainer, { backgroundColor: colors.background }]}>
    <PrimaryButton
      label="Commander"
      onPress={handleCommander}
      disabled={saving || !recette || recette.ingredients.length === 0}
      loading={saving}
    />
  </View>
)}

{showContinuerButton && (
  <View style={[styles.stickyButtonContainer, { backgroundColor: colors.background }]}>
    <PrimaryButton
      label="Continuer"
      onPress={handleConfirm}
      showArrow
    />
  </View>
)}
```

- [ ] **Step 7 : Supprimer la constante AUTO_ADVANCE_STEPS devenue inutile**

Supprimer les lignes :
```tsx
// Steps that accept a tap-to-advance (i.e. selection auto-advances, no explicit CTA needed)
const AUTO_ADVANCE_STEPS: WizardStep[] = ['format', 'zone', 'peau', 'probleme', 'texture', 'mousse', 'forme']
```

Et supprimer la ligne qui l'utilise :
```tsx
const isAutoAdvance = AUTO_ADVANCE_STEPS.includes(step)
```

- [ ] **Step 8 : Vérifier que l'app compile et tester le flow manuellement**

Lancer le dev server :
```bash
npx expo start
```

Vérifier :
- Sélectionner une option → highlight visuel apparaît, bouton "Continuer" apparaît en bas
- Tapper "Continuer" → passage au step suivant, `pendingValue` reset, bouton disparaît
- Changer de sélection avant de confirmer → highlight change, même bouton
- Step `flacon` → bouton "Commander" toujours présent, pas de "Continuer"
- Retour arrière → `pendingValue` reset (via `goTo`)

- [ ] **Step 9 : Commit**

```bash
git add app/(tabs)/creer.tsx
git commit -m "feat: replace auto-advance with explicit Continuer button in soap wizard"
```
