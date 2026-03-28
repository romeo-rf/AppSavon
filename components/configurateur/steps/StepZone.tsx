import { View, Text, TouchableOpacity, Image, StyleSheet, Dimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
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
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Zone du savon</Text>
      <View style={styles.grid}>
        {OPTIONS.map(opt => {
          const isSelected = selected === opt.value
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.card,
                { width: CARD_SIZE, height: CARD_SIZE * 1.25 },
                isSelected && styles.cardSelected,
              ]}
              onPress={() => onSelect(opt.value)}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
            >
              <Image source={IMAGES[opt.value]} style={StyleSheet.absoluteFillObject} resizeMode="cover" />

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
                <View style={styles.checkmark}>
                  <Ionicons name="checkmark-circle" size={25} color="#ffffff" />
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
    backgroundColor: '#fafaf8',
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 36,
    color: '#6c2f00',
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
  cardSelected: {
    borderWidth: 2,
    borderColor: '#6c2f00',
  },
  zoneLabel: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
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
    backgroundColor: '#6c2f00',
    justifyContent: 'center',
    alignItems: 'center',
  },
})
