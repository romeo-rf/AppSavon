import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { BodyZone, Problem } from '@/types'

interface Props { zone: BodyZone; onSelect: (problem: Problem) => void }

const ICON_MAP: Record<Problem, keyof typeof Ionicons.glyphMap> = {
  secheresse:        'water-outline',
  eczema:            'medkit-outline',
  psoriasis:         'shield-outline',
  sensibilite:       'apps-outline',
  acne:              'ellipse-outline',
  rides:             'time-outline',
  taches:            'contrast-outline',
  rougeurs:          'pulse-outline',
  exces_sebum:       'water',
  pores_dilates:     'expand-outline',
  points_noirs:      'remove-circle-outline',
  teint_terne:       'sunny-outline',
  cicatrices:        'bandage-outline',
  irritations:       'flame-outline',
  pellicules:        'snow-outline',
  chute:             'git-branch-outline',
  abimes:            'cut-outline',
  anti_jaunissement: 'color-filter-outline',
  volume:            'resize-outline',
  frisottis:         'sync-outline',
  cheveux_gras:      'water',
  cheveux_secs:      'sunny-outline',
  aucun:             'checkmark-outline',
}

const DESCRIPTIONS: Partial<Record<Problem, string>> = {
  secheresse:   'Peau qui tiraille',
  eczema:       'Zones réactives',
  psoriasis:    'Plaques et desquamation',
  sensibilite:  'Rougeurs passagères',
  acne:         'Imperfections et boutons',
  rides:        'Signes du temps',
  taches:       'Hyperpigmentation',
  rougeurs:     'Réactivité cutanée',
  irritations:  'Inconfort chronique',
  pellicules:   'Squames sur le cuir chevelu',
  chute:        'Fragilité capillaire',
  cheveux_gras: 'Racines à rééquilibrer',
  cheveux_secs: 'Pointes sèches',
  aucun:        'Soin quotidien équilibré',
}

const OPTIONS: Record<BodyZone, { value: Problem; label: string }[]> = {
  visage: [
    { value: 'secheresse',  label: 'Sécheresse' },
    { value: 'acne',        label: 'Acné' },
    { value: 'rides',       label: 'Rides' },
    { value: 'taches',      label: 'Taches' },
    { value: 'sensibilite', label: 'Sensibilité' },
    { value: 'aucun',       label: 'Aucun' },
  ],
  corps: [
    { value: 'secheresse',  label: 'Sécheresse' },
    { value: 'eczema',      label: 'Eczéma' },
    { value: 'psoriasis',   label: 'Psoriasis' },
    { value: 'sensibilite', label: 'Sensibilité' },
    { value: 'aucun',       label: 'Aucun' },
  ],
  mains: [
    { value: 'secheresse',  label: 'Sécheresse' },
    { value: 'irritations', label: 'Irritations' },
    { value: 'aucun',       label: 'Aucun' },
  ],
  cheveux: [
    { value: 'pellicules',   label: 'Pellicules' },
    { value: 'chute',        label: 'Chute' },
    { value: 'cheveux_gras', label: 'Cheveux gras' },
    { value: 'cheveux_secs', label: 'Cheveux secs' },
    { value: 'aucun',        label: 'Aucun' },
  ],
}

export function StepProbleme({ zone, onSelect }: Props) {
  const opts = OPTIONS[zone]
  const regular = opts.filter(o => o.value !== 'aucun')
  const aucun = opts.find(o => o.value === 'aucun')

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Votre problème</Text>

      <View style={styles.list}>
        {regular.map(opt => (
          <TouchableOpacity
            key={opt.value}
            style={styles.card}
            onPress={() => onSelect(opt.value)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={opt.label}
          >
            <View style={styles.iconCircle}>
              <Ionicons name={ICON_MAP[opt.value]} size={18} color="#6c2f00" />
            </View>
            <View style={styles.textBlock}>
              <Text style={styles.label}>{opt.label.toUpperCase()}</Text>
              {DESCRIPTIONS[opt.value] ? (
                <Text style={styles.desc}>{DESCRIPTIONS[opt.value]}</Text>
              ) : null}
            </View>
            <Ionicons name="add-circle-outline" size={20} color="#c8b4a0" />
          </TouchableOpacity>
        ))}
      </View>

      {aucun && (
        <TouchableOpacity
          style={styles.cardAucun}
          onPress={() => onSelect(aucun.value)}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Aucun problème particulier"
        >
          <View style={styles.iconCircleWhite}>
            <Ionicons name="checkmark" size={18} color="#6c2f00" />
          </View>
          <View style={styles.textBlock}>
            <Text style={[styles.label, styles.labelBrown]}>AUCUN</Text>
            <Text style={styles.desc}>Soin quotidien équilibré</Text>
          </View>
        </TouchableOpacity>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingTop: 4,
    paddingBottom: 48,
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 36,
    color: '#6c2f00',
    textAlign: 'center',
    letterSpacing: -0.9,
    lineHeight: 45,
    marginBottom: 32,
  },
  list: {
    gap: 12,
    marginBottom: 12,
  },

  // Regular card
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 17,
    paddingVertical: 17,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(218,194,182,0.3)',
    shadowColor: '#1a1c1b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  // AUCUN card
  cardAucun: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 18,
    gap: 16,
    borderWidth: 2,
    borderColor: '#dac2b6',
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },

  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f4f4f2',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconCircleWhite: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textBlock: {
    flex: 1,
  },
  label: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 14,
    color: '#6c2f00',
    letterSpacing: -0.35,
    lineHeight: 20,
  },
  labelBrown: {
    color: '#6c2f00',
  },
  desc: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    color: '#54433a',
    lineHeight: 16,
    marginTop: 2,
  },
})
