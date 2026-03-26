import { useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { useColors } from '@/constants/colors'
import { supabase } from '@/lib/supabase'
import { ChoixFlacon } from '@/components/configurateur/ChoixFlacon'
import { BottomSheetIngredients } from '@/components/configurateur/BottomSheetIngredients'
import { Flacon } from '@/components/flacon/Flacon'
import { Toast } from '@/components/ui/Toast'
import { useRecetteStore } from '@/store/useRecetteStore'
import { useAuthStore } from '@/store/useAuthStore'
import { useCartStore } from '@/store/useCartStore'
import type { SoapFormat, SoapShape, Soap } from '@/types'

type Step = 'forme' | 'remplissage' | 'finalisation'

export default function CreerScreen() {
  const colors = useColors()
  const router = useRouter()
  const { session } = useAuthStore()
  const { recette, initRecette, reset } = useRecetteStore()
  const { addItem } = useCartStore()
  const [step, setStep] = useState<Step>('forme')
  const [bottomSheetVisible, setBottomSheetVisible] = useState(false)
  const [soapName, setSoapName] = useState('')
  const [saving, setSaving] = useState(false)
  const [toastVisible, setToastVisible] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const handleChoixFlaconComplete = (format: SoapFormat, shape: SoapShape) => {
    initRecette(format, shape)
    setStep('remplissage')
  }

  const handleCapture = async (uri: string) => {
    if (!session) { router.push('/auth/login'); return }
    try {
      const blob = await fetch(uri).then(r => r.blob())
      const filename = `soaps/${session.user.id}/${Date.now()}.png`
      const { error } = await supabase.storage.from('soaps').upload(filename, blob, { contentType: 'image/png', upsert: false })
      let imageUrl = ''
      if (!error) {
        const { data: { publicUrl } } = supabase.storage.from('soaps').getPublicUrl(filename)
        imageUrl = publicUrl
      }
      router.push({ pathname: '/publication', params: { imageUrl, recette: JSON.stringify(recette) } })
    } catch (e) {
      console.error('Capture upload failed', e)
      setToastMessage('Erreur lors de la sauvegarde de la photo')
      setToastVisible(true)
    }
  }

  const handleCommander = async () => {
    if (!session) { router.push('/auth/login'); return }
    if (!recette || recette.ingredients.length === 0) return
    setSaving(true)
    const name = soapName.trim() || 'Mon savon'
    const { data, error } = await supabase.from('soaps').insert({
      user_id: session.user.id,
      name,
      mode: recette.mode,
      format: recette.format,
      body_zone: recette.body_zone,
      ingredients: recette.ingredients,
      color: recette.color,
      shape: recette.shape,
      scent_profile: recette.scent_profile,
      target_problem: recette.target_problem,
      is_public: false,
    }).select().single()
    setSaving(false)
    if (!error && data) {
      await addItem(session.user.id, data as Soap)
      router.push('/(tabs)/commander')
    } else {
      setToastMessage('Erreur lors de la sauvegarde du savon')
      setToastVisible(true)
    }
  }

  const handleRecommencer = () => {
    reset()
    setSoapName('')
    setStep('forme')
  }

  if (step === 'forme') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ChoixFlacon onComplete={handleChoixFlaconComplete} />
      </View>
    )
  }

  if (step === 'remplissage' && recette) {
    const hasIngredients = recette.ingredients.length > 0
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Flacon
            recette={recette}
            onPress={() => setBottomSheetVisible(true)}
          />
          {hasIngredients && (
            <TouchableOpacity
              style={styles.nextBtn}
              onPress={() => { setBottomSheetVisible(false); setStep('finalisation') }}
              accessibilityRole="button"
              accessibilityLabel="Mon savon est prêt"
            >
              <Text style={styles.nextBtnText}>Mon savon est prêt →</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.resetBtn} onPress={handleRecommencer} accessibilityRole="button">
            <Text style={styles.resetText}>↩ Recommencer</Text>
          </TouchableOpacity>
        </ScrollView>
        <BottomSheetIngredients
          visible={bottomSheetVisible}
          format={recette.format}
          onClose={() => setBottomSheetVisible(false)}
        />
        <Toast message={toastMessage} visible={toastVisible} />
      </View>
    )
  }

  if (step === 'finalisation' && recette) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Flacon
            recette={recette}
            soapName={soapName}
            onNameChange={setSoapName}
            onCapture={handleCapture}
            onPress={() => setBottomSheetVisible(true)}
          />
          <View style={styles.actionBtns}>
            <TouchableOpacity
              style={styles.commanderBtn}
              onPress={handleCommander}
              disabled={saving}
              accessibilityRole="button"
              accessibilityLabel="Commander ce savon"
            >
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.commanderBtnText}>🛒 Commander</Text>}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.retourBtn}
              onPress={() => { setBottomSheetVisible(false); setStep('remplissage') }}
              accessibilityRole="button"
            >
              <Text style={styles.retourText}>← Modifier le flacon</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.resetBtn} onPress={handleRecommencer} accessibilityRole="button">
              <Text style={styles.resetText}>↩ Recommencer</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
        <BottomSheetIngredients
          visible={bottomSheetVisible}
          format={recette.format}
          onClose={() => setBottomSheetVisible(false)}
        />
        <Toast message={toastMessage} visible={toastVisible} />
      </View>
    )
  }

  return null
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  nextBtn: { marginHorizontal: 24, backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  nextBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  actionBtns: { paddingHorizontal: 24, paddingBottom: 40, gap: 12 },
  commanderBtn: { backgroundColor: '#8B4513', borderRadius: 12, padding: 16, alignItems: 'center' },
  commanderBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  retourBtn: { alignItems: 'center', padding: 12 },
  retourText: { color: '#8B4513', fontSize: 15 },
  resetBtn: { alignItems: 'center', padding: 12 },
  resetText: { color: '#888', fontSize: 14 },
})
