import { View, Text, TouchableOpacity, Image, StyleSheet, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { BodyZone } from '@/types'

interface Props {
  onSelect: (zone: BodyZone) => void
  selected?: BodyZone
}

const { width } = Dimensions.get('window')
const CARD_SIZE = (width - 24 * 2 - 20) / 2

const IMAGES: Record<BodyZone, any> = {
  visage: require('../../../assets/images/zone-visage.png'),
  corps: require('../../../assets/images/zone-corps.png'),
  mains: require('../../../assets/images/zone-mains.png'),
  cheveux: require('../../../assets/images/zone-cheveux.png'),
}

const OPTIONS: { value: BodyZone; label: string }[] = [
  { value: 'visage', label: 'Visage' },
  { value: 'corps', label: 'Corps' },
  { value: 'mains', label: 'Mains' },
  { value: 'cheveux', label: 'Cheveux' },
]

export function StepZone({ onSelect, selected }: Props) {
  const colors = useColors()
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.primary }]}>Zone du savon</Text>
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
              <Image source={IMAGES[opt.value]} style={styles.image} resizeMode="cover" />

              {/* Gradient overlay from bottom */}
              <LinearGradient
                colors={['rgba(108,47,0,0)', 'rgba(108,47,0,0.6)']}
                start={{ x: 0, y: 0.4 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />

              {/* Zone label */}
              <Text style={styles.zoneLabel}>{opt.label}</Text>

              {/* Selected checkmark */}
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
  image: {
    width: '100%',
    height: '100%',
  },
  zoneLabel: {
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
