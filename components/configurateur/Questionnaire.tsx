import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import type { SoapFormat, BodyZone, SkinType, Problem, ScentProfile, SoapShape } from '@/types'

interface QuestionnaireAnswers {
  format: SoapFormat
  body_zone: BodyZone
  skin_type: SkinType
  problem: Problem
  scent: ScentProfile
  color: string
  shape: SoapShape
}

const COLORS_MAP = [
  { label: 'Blanc naturel', hex: '#F5F0E8' },
  { label: 'Jaune miel', hex: '#E8A020' },
  { label: 'Orange', hex: '#F0A040' },
  { label: 'Terracotta', hex: '#C05030' },
  { label: 'Rose', hex: '#F0A0B0' },
  { label: 'Mauve', hex: '#C060A0' },
  { label: 'Vert', hex: '#4A9B6A' },
  { label: 'Noir', hex: '#2A2A2A' },
]

const STEPS = [
  {
    key: 'format',
    question: 'Quel type de savon souhaitez-vous ?',
    options: [
      { value: 'solide', label: '🧼 Solide', desc: 'Savon en barre traditionnel' },
      { value: 'liquide', label: '🧴 Liquide', desc: 'Gel lavant ou shampooing' },
    ],
  },
  {
    key: 'body_zone',
    question: 'Pour quelle zone du corps ?',
    options: [
      { value: 'visage', label: '👤 Visage', desc: 'Formule douce et non-comédogène' },
      { value: 'corps', label: '🧍 Corps', desc: 'Usage quotidien sous la douche' },
      { value: 'mains', label: '🤲 Mains', desc: 'Hydratant et protecteur' },
      { value: 'cheveux', label: '💇 Cheveux', desc: 'Shampooing solide ou liquide' },
    ],
  },
  {
    key: 'skin_type',
    question: 'Quel est votre type de peau ?',
    options: [
      { value: 'seche', label: '🏜️ Sèche', desc: 'Tiraillements, manque de confort' },
      { value: 'grasse', label: '💧 Grasse', desc: 'Brillances, pores dilatés' },
      { value: 'mixte', label: '⚖️ Mixte', desc: 'Grasse en T, sèche sur les joues' },
      { value: 'sensible', label: '🌸 Sensible', desc: 'Réactive, rougeurs fréquentes' },
      { value: 'normale', label: '✨ Normale', desc: 'Équilibrée, sans problème particulier' },
    ],
  },
  {
    key: 'problem',
    question: 'Avez-vous un problème ciblé ?',
    options: [
      { value: 'aucun', label: '😊 Aucun', desc: 'Soin quotidien standard' },
      { value: 'eczema', label: '🔴 Eczéma', desc: 'Peau sèche, irritée, qui démange' },
      { value: 'acne', label: '🟠 Acné', desc: 'Points noirs, boutons, excès de sébum' },
      { value: 'psoriasis', label: '🟡 Psoriasis', desc: 'Plaques, squames, démangeaisons' },
      { value: 'rides', label: '🕰️ Rides', desc: 'Anti-âge, fermeté' },
      { value: 'pellicules', label: '❄️ Pellicules', desc: 'Cuir chevelu irrité (cheveux)' },
    ],
  },
  {
    key: 'scent',
    question: 'Quelle odeur préférez-vous ?',
    options: [
      { value: 'neutre', label: '🌫️ Neutre', desc: 'Sans parfum' },
      { value: 'floral', label: '🌹 Floral', desc: 'Lavande, rose' },
      { value: 'boise', label: '🌲 Boisé', desc: 'Cèdre, santal' },
      { value: 'fruite', label: '🍊 Fruité', desc: 'Orange, agrumes' },
      { value: 'frais', label: '🌿 Frais', desc: 'Menthe, eucalyptus' },
    ],
  },
  {
    key: 'color',
    question: 'Choisissez une couleur',
    isColor: true,
    options: COLORS_MAP.map(c => ({ value: c.hex, label: c.label, colorHex: c.hex })),
  },
  {
    key: 'shape',
    question: 'Quelle forme pour votre savon ?',
    isShape: true,
    options: [],  // dynamique selon format
  },
]

interface Props {
  onComplete: (answers: QuestionnaireAnswers) => void
}

export function Questionnaire({ onComplete }: Props) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Partial<QuestionnaireAnswers>>({})

  const currentStep = STEPS[step]

  const getShapeOptions = () => {
    if (answers.format === 'liquide') {
      return [{ value: 'bouteille_pompe', label: '🧴 Bouteille pompe', desc: 'Format automatique pour les liquides' }]
    }
    return [
      { value: 'rectangle', label: '▬ Rectangle', desc: 'Classique et pratique' },
      { value: 'ovale', label: '⬭ Ovale', desc: 'Ergonomique en main' },
      { value: 'coeur', label: '❤️ Cœur', desc: 'Idéal pour offrir' },
      { value: 'etoile', label: '⭐ Étoile', desc: 'Original et créatif' },
    ]
  }

  const getOptions = () => {
    if (currentStep.key === 'shape') return getShapeOptions()
    return currentStep.options as any[]
  }

  const handleSelect = (value: string) => {
    const newAnswers = { ...answers, [currentStep.key]: value }
    setAnswers(newAnswers)

    // Auto-select bouteille_pompe and skip shape step for liquid
    if (currentStep.key === 'format' && value === 'liquide') {
      const withShape = { ...newAnswers, shape: 'bouteille_pompe' as SoapShape }
      setAnswers(withShape)
    }

    if (step < STEPS.length - 1) {
      // Skip shape step if liquide (already set above)
      if (currentStep.key === 'scent' && newAnswers.format === 'liquide') {
        const fullAnswers = { ...newAnswers, shape: 'bouteille_pompe' as SoapShape }
        setAnswers(fullAnswers)
        if (Object.keys(fullAnswers).length >= 7) {
          onComplete(fullAnswers as QuestionnaireAnswers)
        } else {
          setStep(step + 1)  // still go to color step
        }
        return
      }
      setStep(step + 1)
    } else {
      const finalAnswers = { ...newAnswers, [currentStep.key]: value }
      if (finalAnswers.format === 'liquide') finalAnswers.shape = 'bouteille_pompe'
      onComplete(finalAnswers as QuestionnaireAnswers)
    }
  }

  const options = getOptions()
  const progress = (step / STEPS.length) * 100

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Barre de progression */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
      <Text style={styles.stepIndicator}>Étape {step + 1}/{STEPS.length}</Text>

      <Text style={styles.question} accessibilityRole="header">
        {currentStep.question}
      </Text>

      {currentStep.isColor ? (
        // Grille de couleurs
        <View style={styles.colorGrid}>
          {options.map(opt => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.colorOption, { backgroundColor: opt.colorHex }]}
              onPress={() => handleSelect(opt.value)}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
            >
              <Text style={styles.colorLabel}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        // Liste d'options
        options.map(opt => (
          <TouchableOpacity
            key={opt.value}
            style={styles.option}
            onPress={() => handleSelect(opt.value)}
            accessibilityRole="button"
            accessibilityLabel={`${opt.label}. ${opt.desc}`}
          >
            <Text style={styles.optionLabel}>{opt.label}</Text>
            {opt.desc && <Text style={styles.optionDesc}>{opt.desc}</Text>}
          </TouchableOpacity>
        ))
      )}

      {step > 0 && (
        <TouchableOpacity style={styles.backBtn} onPress={() => setStep(step - 1)} accessibilityRole="button" accessibilityLabel="Étape précédente">
          <Text style={styles.backText}>← Précédent</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  content: { padding: 24, paddingBottom: 40 },
  progressBar: { height: 4, backgroundColor: '#E0D8D0', borderRadius: 2, marginBottom: 8 },
  progressFill: { height: 4, backgroundColor: '#8B4513', borderRadius: 2 },
  stepIndicator: { fontSize: 12, color: '#888', marginBottom: 16 },
  question: { fontSize: 22, fontWeight: 'bold', marginBottom: 24, color: '#1A1A1A', lineHeight: 30 },
  option: { padding: 16, borderRadius: 12, backgroundColor: '#fff', marginBottom: 12, borderWidth: 1, borderColor: '#E0D8D0' },
  optionLabel: { fontSize: 17, fontWeight: '600', marginBottom: 2 },
  optionDesc: { fontSize: 13, color: '#777' },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  colorOption: { width: '45%', height: 60, borderRadius: 12, justifyContent: 'flex-end', padding: 8 },
  colorLabel: { fontSize: 11, fontWeight: '600', color: '#fff', textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
  backBtn: { marginTop: 20, alignItems: 'center' },
  backText: { color: '#8B4513', fontSize: 15 },
})
