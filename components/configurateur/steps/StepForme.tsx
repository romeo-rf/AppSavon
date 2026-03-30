import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { SoapShape } from '@/types'

interface Props { onSelect: (shape: SoapShape) => void; selected?: SoapShape | null }

const { width } = Dimensions.get('window')
const CARD_SIZE = (width - 24 * 2 - 20) / 2

// bouteille_pompe excluded — liquid format bypasses this step entirely (goes straight to 'flacon')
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
                  <Ionicons name="checkmark-circle" size={25} color={colors.buttonPrimaryText} />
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
