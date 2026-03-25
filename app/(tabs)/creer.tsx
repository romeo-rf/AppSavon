import { useState, useEffect } from 'react'
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useColors } from '@/constants/colors'
import { supabase } from '@/lib/supabase'
import { Questionnaire } from '@/components/configurateur/Questionnaire'
import { ModeAvance } from '@/components/configurateur/ModeAvance'
import { Flacon } from '@/components/flacon/Flacon'
import { useRecetteStore } from '@/store/useRecetteStore'
import { useAuthStore } from '@/store/useAuthStore'
import { generateRecette } from '@/lib/scoring'
import type { SoapFormat, BodyZone, RecetteIngredient } from '@/types'

type Mode = 'choice' | 'questionnaire' | 'avance' | 'flacon'

export default function CreerScreen() {
  const colors = useColors()
  const [mode, setMode] = useState<Mode>('choice')
  const [configurateurMode, setConfigurateurMode] = useState<'novice' | 'avance'>('novice')
  const [selectedFormat, setSelectedFormat] = useState<SoapFormat>('solide')
  const [selectedZone, setSelectedZone] = useState<BodyZone>('corps')
  const [soapName, setSoapName] = useState('')
  const { setRecette, recette } = useRecetteStore()
  const router = useRouter()
  const { session } = useAuthStore()

  const handleCapture = async (uri: string) => {
    if (!session) {
      router.push('/auth/login')
      return
    }
    // Upload to Supabase Storage
    const blob = await fetch(uri).then(r => r.blob())
    const filename = `soaps/${session.user.id}/${Date.now()}.png`
    const { error } = await supabase.storage.from('soaps').upload(filename, blob, { contentType: 'image/png', upsert: false })
    let imageUrl = ''
    if (!error) {
      const { data: { publicUrl } } = supabase.storage.from('soaps').getPublicUrl(filename)
      imageUrl = publicUrl
    }
    router.push({ pathname: '/publication', params: { imageUrl, recette: JSON.stringify(recette) } })
  }

  const handleQuestionnaireComplete = async (answers: any) => {
    const { data: ingredients } = await supabase.from('ingredients').select('*')
    const recetteGeneree = generateRecette(answers, ingredients ?? [])
    setRecette(recetteGeneree)
    setMode('flacon')
  }

  const handleModeAvanceComplete = async (ingredients: RecetteIngredient[]) => {
    const { data: allIng } = await supabase.from('ingredients').select('*')
    const total = ingredients.reduce((sum, i) => sum + i.pct, 0)
    const normalized = ingredients.map(i => ({ ...i, pct: Math.round((i.pct / total) * 100 * 10) / 10 }))
    setRecette({
      ingredients: normalized,
      format: selectedFormat,
      body_zone: selectedZone,
      skin_type: 'normale',
      target_problem: 'aucun',
      scent_profile: 'neutre',
      color: '#F5F0E8',
      shape: selectedFormat === 'liquide' ? 'bouteille_pompe' : 'rectangle',
      mode: 'avance',
    })
    setMode('flacon')
  }

  if (mode === 'choice') {
    return (
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Créer mon savon</Text>
        <Text style={styles.subtitle}>Choisissez votre mode de création</Text>
        <TouchableOpacity style={styles.modeCard} onPress={() => { setConfigurateurMode('novice'); setMode('questionnaire') }} accessibilityRole="button">
          <Text style={styles.modeEmoji}>🎯</Text>
          <View>
            <Text style={styles.modeTitle}>Mode Guidé</Text>
            <Text style={styles.modeDesc}>Répondez à 7 questions, on s'occupe du reste</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.modeCard} onPress={() => { setConfigurateurMode('avance'); setMode('avance') }} accessibilityRole="button">
          <Text style={styles.modeEmoji}>🔬</Text>
          <View>
            <Text style={styles.modeTitle}>Mode Expert</Text>
            <Text style={styles.modeDesc}>Choisissez librement vos ingrédients et proportions</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    )
  }

  if (mode === 'questionnaire') {
    return <Questionnaire onComplete={handleQuestionnaireComplete} />
  }

  if (mode === 'avance') {
    return <ModeAvance format={selectedFormat} body_zone={selectedZone} onComplete={handleModeAvanceComplete} />
  }

  if (mode === 'flacon' && recette) {
    return (
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
        <Flacon
          recette={recette}
          soapName={soapName}
          onNameChange={setSoapName}
          onCapture={handleCapture}
        />
        <TouchableOpacity style={styles.resetBtn} onPress={() => setMode('choice')} accessibilityRole="button">
          <Text style={styles.resetText}>↩ Recommencer</Text>
        </TouchableOpacity>
      </ScrollView>
    )
  }

  return null
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  content: { padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 8, marginTop: 40 },
  subtitle: { color: '#555', marginBottom: 24 },
  modeCard: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#E0D8D0' },
  modeEmoji: { fontSize: 36 },
  modeTitle: { fontSize: 18, fontWeight: 'bold' },
  modeDesc: { color: '#777', fontSize: 13, marginTop: 2 },
  resetBtn: { margin: 24, alignItems: 'center' },
  resetText: { color: '#8B4513', fontSize: 15 },
})
