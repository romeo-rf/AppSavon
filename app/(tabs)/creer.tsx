import { useState, useEffect, useRef } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Animated, ActivityIndicator, Alert, Modal, TextInput } from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { generateRecette } from '@/lib/scoring'
import { buildSoapImageUrl } from '@/lib/image'
import { useRecetteStore } from '@/store/useRecetteStore'
import { useAuthStore } from '@/store/useAuthStore'
import { useCartStore } from '@/store/useCartStore'
import { Flacon } from '@/components/flacon/Flacon'
import { BottomSheetIngredients } from '@/components/configurateur/BottomSheetIngredients'
import { StepFormat } from '@/components/configurateur/steps/StepFormat'
import { StepZone } from '@/components/configurateur/steps/StepZone'
import { StepPeau } from '@/components/configurateur/steps/StepPeau'
import { StepProbleme } from '@/components/configurateur/steps/StepProbleme'
import { StepTexture } from '@/components/configurateur/steps/StepTexture'
import { StepMousse } from '@/components/configurateur/steps/StepMousse'
import { StepForme } from '@/components/configurateur/steps/StepForme'
import { deriveColor, deriveScent } from '@/lib/recette-utils'
import { WizardHeader } from '@/components/ui/WizardHeader'
import { WizardProgress } from '@/components/configurateur/WizardProgress'
import { PrimaryButton } from '@/components/ui/PrimaryButton'
import type { SoapFormat, SoapShape, BodyZone, SkinType, SkinTypeCheveux, Problem, Texture, Mousse, Ingredient } from '@/types'

type WizardStep =
  | 'format' | 'zone' | 'peau' | 'probleme'
  | 'texture' | 'mousse'
  | 'forme' | 'flacon'

// Map each wizard step to a 1-based index for the progress bar
const STEP_INDEX: Record<WizardStep, number> = {
  format: 1,
  zone: 2,
  peau: 3,
  probleme: 4,
  texture: 5,
  mousse: 6,
  forme: 7,
  flacon: 7,
}
const TOTAL_STEPS = 7

export default function CreerScreen() {
  const colors = useColors()
  const router = useRouter()
  const { session } = useAuthStore()
  const { recette, initRecette, setRecette, setTexture, setMousse, reset, addIngredient } = useRecetteStore()
  const { addItem } = useCartStore()

  const [step, setStep] = useState<WizardStep>('format')
  const [format, setFormat] = useState<SoapFormat | null>(null)
  const [zone, setZone] = useState<BodyZone | null>(null)
  const [soapName, setSoapName] = useState('Mon savon')
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([])
  const [bottomSheetVisible, setBottomSheetVisible] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pendingValue, setPendingValue] = useState<SoapFormat | BodyZone | SkinType | SkinTypeCheveux | Problem | Texture | Mousse | SoapShape | null>(null)
  const [partageModalVisible, setPartageModalVisible] = useState(false)
  const [comment, setComment] = useState('')
  const confirmingRef = useRef(false)
  const fadeAnim = useRef(new Animated.Value(1)).current
  const timerIdsRef = useRef<ReturnType<typeof setTimeout>[]>([])
  
  const params = useLocalSearchParams()

  useEffect(() => {
    if (params.step && ['format', 'zone', 'peau', 'probleme', 'texture', 'mousse', 'forme', 'flacon'].includes(params.step as string)) {
      setStep(params.step as WizardStep)
    }
    if (params.copyName) {
      setSoapName(params.copyName as string)
    }
  }, [params.step, params.copyName])

  useEffect(() => {
    if (recette) {
      if (!format) setFormat(recette.format)
      if (!zone) setZone(recette.body_zone)
    }
  }, [recette, format, zone])

  useEffect(() => {
    supabase.from('ingredients').select('*').then(({ data }) => {
      if (data) setAllIngredients(data as Ingredient[])
    })
    return () => { timerIdsRef.current.forEach(clearTimeout) }
  }, [])

  const goTo = (next: WizardStep) => {
    confirmingRef.current = false // release double-tap guard
    setPendingValue(null)
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start()
    setStep(next)
  }

  const handleFormat = (f: SoapFormat) => setPendingValue(f)
  const handleZone = (z: BodyZone) => setPendingValue(z)
  const handlePeau = (skinType: SkinType | SkinTypeCheveux) => setPendingValue(skinType)
  const handleProbleme = (problem: Problem) => setPendingValue(problem)
  const handleTexture = (texture: Texture) => setPendingValue(texture)
  const handleMousse = (mousse: Mousse) => setPendingValue(mousse)
  const handleForme = (shape: SoapShape) => setPendingValue(shape)

  const handleConfirm = () => {
    if (pendingValue === null || confirmingRef.current) return
    confirmingRef.current = true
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
        if (recette) setRecette({ ...recette, skin_type: pendingValue as SkinType | SkinTypeCheveux })
        goTo('probleme')
        break
      }
      case 'probleme': {
        if (recette) setRecette({ ...recette, target_problem: pendingValue as Problem })
        goTo('texture')
        break
      }
      case 'texture': {
        setTexture(pendingValue as Texture)
        goTo('mousse')
        break
      }
      case 'mousse': {
        setMousse(pendingValue as Mousse)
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

  const generateAndPour = (shape?: SoapShape) => {
    if (!recette || allIngredients.length === 0) return
    const answers = {
      format: recette.format,
      body_zone: recette.body_zone,
      skin_type: recette.skin_type,
      problem: recette.target_problem,
      shape: shape ?? recette.shape,
      texture: recette.texture,
      mousse: recette.mousse,
    }
    const generated = generateRecette(answers as any, allIngredients)
    const derivedColor = deriveColor(generated.ingredients)
    const derivedScent = deriveScent(generated.ingredients)
    setRecette({
      ...generated,
      color: derivedColor,
      scent_profile: derivedScent,
      shape: shape ?? recette.shape,
    })
    timerIdsRef.current.forEach(clearTimeout)
    timerIdsRef.current = generated.ingredients.map((item, i) =>
      setTimeout(() => addIngredient(item), i * 150)
    )
  }

  const handleCommander = async () => {
    if (!recette || recette.ingredients.length === 0) return
    if (!session) { router.push('/auth/login'); return }
    setSaving(true)
    const imageUrl = buildSoapImageUrl(recette, soapName || 'Mon savon')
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
    setSaving(false)
    if (error || !data) return
    await addItem(session.user.id, data as any)
    reset()
    router.push('/(tabs)/commander')
  }

  const handlePartager = () => {
    if (!recette || recette.ingredients.length === 0) return
    if (!session) { router.push('/auth/login'); return }
    setPartageModalVisible(true)
  }

  const handlePublish = async () => {
    if (!recette || !session || !soapName.trim()) return
    setSaving(true)
    const imageUrl = buildSoapImageUrl(recette, soapName.trim())
    const { error } = await supabase.from('soaps').insert({
      user_id: session.user.id,
      name: soapName.trim(),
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
      is_public: true,
      description: comment.trim() || null,
      image_url: imageUrl,
    })
    setSaving(false)
    if (!error) {
      setPartageModalVisible(false)
      setComment('')
      reset()
      router.replace('/')
    }
  }

  const handleRecommencer = () => {
    timerIdsRef.current.forEach(clearTimeout)
    reset()
    setFormat(null)
    setZone(null)
    setSoapName('Mon savon')
    setPendingValue(null)
    setStep('format')
  }

  const handleCancel = () => {
    const cancelAndExit = () => {
      timerIdsRef.current.forEach(clearTimeout)
      reset()
      setFormat(null)
      setZone(null)
      setSoapName('Mon savon')
      setPendingValue(null)
      setStep('format')
      if (router.canGoBack()) {
        router.back()
      } else {
        router.replace('/')
      }
    }

    if (step === 'format') {
      cancelAndExit()
      return
    }

    Alert.alert(
      'Abandonner ce savon ?',
      'Ta progression sera perdue.',
      [
        { text: 'Continuer', style: 'cancel' },
        { text: 'Abandonner', style: 'destructive', onPress: cancelAndExit },
      ]
    )
  }

  const canGoBack = step !== 'format'
  const handleBack = () => {
    const prev: Record<WizardStep, WizardStep | null> = {
      format: null, zone: 'format', peau: 'zone', probleme: 'peau',
      texture: 'probleme', mousse: 'texture',
      forme: 'mousse', flacon: format === 'liquide' ? 'mousse' : 'forme',
    }
    const p = prev[step]
    if (p) goTo(p)
  }

  const showStickyButton = step === 'flacon'
  const showContinuerButton = step !== 'flacon' && pendingValue !== null

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      {step === 'flacon' ? (
        <WizardHeader onBack={handleRecommencer} showBack showCancel onCancel={handleCancel} />
      ) : (
        <WizardHeader onBack={canGoBack ? handleBack : undefined} showBack={canGoBack} showCancel onCancel={handleCancel} />
      )}

      {/* Progress bar — hidden on flacon (final step) */}
      {step !== 'flacon' && (
        <WizardProgress
          step={STEP_INDEX[step]}
          totalSteps={TOTAL_STEPS}
        />
      )}

      {/* Step content */}
      <Animated.View style={[styles.stepContainer, { opacity: fadeAnim }]}>
        {step === 'format' && <StepFormat onSelect={handleFormat} selected={(pendingValue as SoapFormat) ?? undefined} />}
        {step === 'zone' && <StepZone onSelect={handleZone} selected={(pendingValue as BodyZone) ?? undefined} />}
        {step === 'peau' && zone && <StepPeau zone={zone} onSelect={handlePeau} selected={(pendingValue as SkinType | SkinTypeCheveux) ?? undefined} />}
        {step === 'probleme' && zone && <StepProbleme zone={zone} onSelect={handleProbleme} selected={(pendingValue as Problem) ?? undefined} />}
        {step === 'texture' && <StepTexture onSelect={handleTexture} selected={(pendingValue as Texture) ?? undefined} />}
        {step === 'mousse' && <StepMousse onSelect={handleMousse} selected={(pendingValue as Mousse) ?? undefined} />}
        {step === 'forme' && <StepForme onSelect={handleForme} selected={(pendingValue as SoapShape) ?? undefined} />}

        {step === 'flacon' && recette && (
          <View style={styles.flaconNonScrollable}>
            <Flacon
              recette={recette}
              soapName={soapName}
              onNameChange={setSoapName}
              onPress={() => setBottomSheetVisible(true)}
              allIngredients={allIngredients}
            />

            {/* Chips résumé format / zone / texture / mousse */}
            <View style={styles.chipsRow}>
              <View style={[styles.chip, { backgroundColor: colors.primary + '20' }]}>
                <Text style={[styles.chipText, { color: colors.primary }]}>
                  {recette.body_zone}
                </Text>
              </View>
              <View style={[styles.chip, { backgroundColor: colors.primary + '20' }]}>
                <Text style={[styles.chipText, { color: colors.primary }]}>
                  {recette.format}
                </Text>
              </View>
              {recette.texture ? (
                <View style={[styles.chip, { backgroundColor: colors.primary + '20' }]}>
                  <Text style={[styles.chipText, { color: colors.primary }]}>{recette.texture}</Text>
                </View>
              ) : null}
              {recette.mousse ? (
                <View style={[styles.chip, { backgroundColor: colors.primary + '20' }]}>
                  <Text style={[styles.chipText, { color: colors.primary }]}>{recette.mousse}</Text>
                </View>
              ) : null}
            </View>

            {/* Composition (Commentée pour que tout tienne sur une seule page non scrollable)
            {recette.ingredients.length > 0 && (
              <View style={[styles.compositionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.compositionTitle, { color: colors.text }]}>Composition</Text>
                {[...recette.ingredients]
                  .sort((a, b) => b.pct - a.pct)
                  .map(item => (
                    <View key={item.ingredient.id} style={[styles.ingredientRow, { borderBottomColor: colors.border }]}>
                      <View style={[styles.ingredientDot, { backgroundColor: item.ingredient.color_hex }]} />
                      <View style={styles.ingredientInfo}>
                        <Text style={[styles.ingredientName, { color: colors.text }]}>{item.ingredient.name}</Text>
                        {item.ingredient.description ? (
                          <Text style={[styles.ingredientDesc, { color: colors.textTertiary }]} numberOfLines={1}>{item.ingredient.description}</Text>
                        ) : null}
                      </View>
                      <Text style={[styles.ingredientPct, { color: colors.primary }]}>{item.pct}%</Text>
                    </View>
                  ))}
                <TouchableOpacity
                  style={styles.addIngredientBtn}
                  onPress={() => setBottomSheetVisible(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Ajouter un ingrédient"
                >
                  <Text style={[styles.addIngredientText, { color: colors.primary }]}>+ Ajouter un ingrédient</Text>
                </TouchableOpacity>
              </View>
            )}
            */}


          </View>
        )}
      </Animated.View>

      {/* Sticky CTA button — shown on flacon step */}
      {showStickyButton && (
        <View style={[styles.stickyButtonContainer, { backgroundColor: colors.background, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
          <TouchableOpacity
            style={[styles.iconActionBtn, { borderColor: colors.primary, backgroundColor: colors.primary + '10' }]}
            onPress={() => setBottomSheetVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Ajouter un ingrédient"
          >
            <Ionicons name="add" size={26} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconActionBtn, { borderColor: recette?.ingredients?.length ? colors.textSecondary : colors.border }]}
            onPress={handlePartager}
            disabled={!recette || recette.ingredients.length === 0}
            accessibilityRole="button"
            accessibilityLabel="Partager ce savon"
          >
            <Ionicons name="share-outline" size={24} color={recette?.ingredients?.length ? colors.textSecondary : colors.border} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <PrimaryButton
              label="Commander"
              onPress={handleCommander}
              disabled={saving || !recette || recette.ingredients.length === 0}
              loading={saving}
            />
          </View>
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

      {recette && (
        <BottomSheetIngredients
          visible={bottomSheetVisible}
          format={recette.format}
          onClose={() => setBottomSheetVisible(false)}
        />
      )}

      {/* Modal Partager */}
      <Modal visible={partageModalVisible} transparent animationType="slide" onRequestClose={() => setPartageModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} onPress={() => setPartageModalVisible(false)} />
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Publier mon savon</Text>
              <TouchableOpacity onPress={() => setPartageModalVisible(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            
            <Text style={[styles.modalLabel, { color: colors.textSecondary }]}>Ajouter un commentaire (optionnel)</Text>
            <TextInput
              style={[styles.modalInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
              placeholder="Décris ton expérience de création..."
              placeholderTextColor={colors.textTertiary}
              value={comment}
              onChangeText={setComment}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <PrimaryButton
              label="Publier sur le feed"
              onPress={handlePublish}
              disabled={saving}
              loading={saving}
            />
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  stepContainer: { flex: 1 },
  flaconNonScrollable: { flex: 1, paddingBottom: 100, justifyContent: 'space-between' },

  // Chips résumé
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 20, marginBottom: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  chipText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },

  // Composition card
  compositionCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  compositionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  ingredientDot: { width: 12, height: 12, borderRadius: 6 },
  ingredientInfo: { flex: 1 },
  ingredientName: { fontSize: 14, fontWeight: '600', fontFamily: Fonts.bodySemiBold },
  ingredientDesc: { fontSize: 11, marginTop: 2 },
  ingredientPct: { fontSize: 14, fontWeight: '700', minWidth: 36, textAlign: 'right' },
  addIngredientBtn: { marginTop: 10, alignItems: 'center', paddingVertical: 8 },
  addIngredientText: { fontSize: 14, fontWeight: '600' },

  // Secondary action row (partager)
  secondaryActionRow: { paddingHorizontal: 20, marginBottom: 12 },
  secondaryBtn: { borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 2 },
  secondaryBtnText: { fontWeight: 'bold', fontSize: 16 },

  iconActionBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Spacer so content clears the sticky button
  stickySpacerBottom: { height: 120 },

  // Sticky CTA
  stickyButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 16,
  },

  // Modal Partager
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontFamily: Fonts.bodySemiBold },
  modalLabel: { fontSize: 14, marginBottom: 8, fontFamily: Fonts.bodyMedium },
  modalInput: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 15, marginBottom: 24, minHeight: 100 },
})
