import { useState, useEffect, useRef } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Animated, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { useColors } from '@/constants/colors'
import { supabase } from '@/lib/supabase'
import { generateRecette } from '@/lib/scoring'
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
import type { SoapFormat, SoapShape, BodyZone, SkinType, SkinTypeCheveux, Problem, Texture, Mousse, Ingredient } from '@/types'

type WizardStep =
  | 'format' | 'zone' | 'peau' | 'probleme'
  | 'texture' | 'mousse'
  | 'forme' | 'flacon'

export default function CreerScreen() {
  const colors = useColors()
  const router = useRouter()
  const { session } = useAuthStore()
  const { recette, initRecette, setRecette, setTexture, setMousse, reset, addIngredient } = useRecetteStore()
  const { addItem } = useCartStore()

  const [step, setStep] = useState<WizardStep>('format')
  const [format, setFormat] = useState<SoapFormat | null>(null)
  const [zone, setZone] = useState<BodyZone | null>(null)
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([])
  const [bottomSheetVisible, setBottomSheetVisible] = useState(false)
  const [saving, setSaving] = useState(false)
  const fadeAnim = useRef(new Animated.Value(1)).current
  const timerIdsRef = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    supabase.from('ingredients').select('*').then(({ data }) => {
      if (data) setAllIngredients(data as Ingredient[])
    })
    return () => { timerIdsRef.current.forEach(clearTimeout) }
  }, [])

  const goTo = (next: WizardStep) => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start()
    setStep(next)
  }

  const handleFormat = (f: SoapFormat) => {
    setFormat(f)
    const shape: SoapShape = f === 'liquide' ? 'bouteille_pompe' : 'rectangle'
    initRecette(f, shape)
    goTo('zone')
  }

  const handleZone = (z: BodyZone) => {
    setZone(z)
    if (recette) setRecette({ ...recette, body_zone: z })
    goTo('peau')
  }

  const handlePeau = (skinType: SkinType | SkinTypeCheveux) => {
    if (recette) setRecette({ ...recette, skin_type: skinType })
    goTo('probleme')
  }

  const handleProbleme = (problem: Problem) => {
    if (recette) setRecette({ ...recette, target_problem: problem })
    goTo('texture')
  }

  const handleTexture = (texture: Texture) => {
    setTexture(texture)
    goTo('mousse')
  }

  const handleMousse = (mousse: Mousse) => {
    setMousse(mousse)
    if (format === 'liquide') {
      generateAndPour()
      goTo('flacon')
    } else {
      goTo('forme')
    }
  }

  const handleForme = (shape: SoapShape) => {
    if (recette) setRecette({ ...recette, shape })
    generateAndPour(shape)
    goTo('flacon')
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
    const { data, error } = await supabase.from('soaps').insert({
      user_id: session.user.id,
      name: 'Mon savon',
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
    }).select('*').single()
    setSaving(false)
    if (error || !data) return
    await addItem(session.user.id, data as any)
    reset()
    router.push('/(tabs)/commander')
  }

  const handlePartager = async () => {
    if (!recette || recette.ingredients.length === 0) return
    router.push({ pathname: '/publication', params: { recette: JSON.stringify(recette), soapName: 'Mon savon' } })
  }

  const handleRecommencer = () => {
    timerIdsRef.current.forEach(clearTimeout)
    reset()
    setFormat(null)
    setZone(null)
    setStep('format')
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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View style={[styles.stepContainer, { opacity: fadeAnim }]}>
        {step === 'format' && <StepFormat onSelect={handleFormat} />}
        {step === 'zone' && <StepZone onSelect={handleZone} />}
        {step === 'peau' && zone && <StepPeau zone={zone} onSelect={handlePeau} />}
        {step === 'probleme' && zone && <StepProbleme zone={zone} onSelect={handleProbleme} />}
        {step === 'texture' && <StepTexture onSelect={handleTexture} />}
        {step === 'mousse' && <StepMousse onSelect={handleMousse} />}
        {step === 'forme' && <StepForme onSelect={handleForme} />}

        {step === 'flacon' && recette && (
          <ScrollView contentContainerStyle={styles.flaconContent}>
            <Flacon
              recette={recette}
              onPress={() => setBottomSheetVisible(true)}
              allIngredients={allIngredients}
            />
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
                onPress={handleCommander}
                disabled={saving}
                accessibilityRole="button"
                accessibilityLabel="Commander ce savon"
              >
                {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>🛒 Commander</Text>}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.secondaryBtn, { borderColor: colors.primary }]}
                onPress={handlePartager}
                accessibilityRole="button"
                accessibilityLabel="Partager ce savon"
              >
                <Text style={[styles.secondaryBtnText, { color: colors.primary }]}>🌍 Partager</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </Animated.View>

      {canGoBack && step !== 'flacon' && (
        <TouchableOpacity style={styles.backBtn} onPress={handleBack} accessibilityRole="button">
          <Text style={[styles.backBtnText, { color: colors.textSecondary }]}>← Retour</Text>
        </TouchableOpacity>
      )}
      {step === 'flacon' && (
        <TouchableOpacity style={styles.backBtn} onPress={handleRecommencer} accessibilityRole="button">
          <Text style={[styles.backBtnText, { color: colors.textSecondary }]}>↩ Recommencer</Text>
        </TouchableOpacity>
      )}

      {recette && (
        <BottomSheetIngredients
          visible={bottomSheetVisible}
          format={recette.format}
          onClose={() => setBottomSheetVisible(false)}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  stepContainer: { flex: 1 },
  flaconContent: { paddingBottom: 40 },
  primaryBtn: { marginHorizontal: 24, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 12 },
  primaryBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  secondaryBtn: { marginHorizontal: 24, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8, borderWidth: 2 },
  secondaryBtnText: { fontWeight: 'bold', fontSize: 16 },
  actions: {},
  backBtn: { alignItems: 'center', paddingVertical: 12, paddingBottom: 24 },
  backBtnText: { fontSize: 15 },
})
