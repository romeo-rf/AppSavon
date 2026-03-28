import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { SoapFormat } from '@/types'

interface Props {
  onSelect: (format: SoapFormat) => void
  selected?: SoapFormat
}

const LIQUID_IMAGE = require('../../../assets/images/savon-liquide.png')
const SOLID_IMAGE = require('../../../assets/images/savon-solide.png')

const OPTIONS: { value: SoapFormat; label: string; image: any }[] = [
  { value: 'liquide', label: 'Liquide', image: LIQUID_IMAGE },
  { value: 'solide', label: 'Solide', image: SOLID_IMAGE },
]

export function StepFormat({ onSelect, selected }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {OPTIONS.map(opt => {
          const isSelected = selected === opt.value
          return (
            <TouchableOpacity
              key={opt.value}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => onSelect(opt.value)}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
            >
              <Image source={opt.image} style={styles.image} resizeMode="cover" />

              {/* Checkmark overlay */}
              {isSelected && (
                <View style={styles.checkmark}>
                  <Ionicons name="checkmark-circle" size={25} color="#6c2f00" />
                </View>
              )}

              {/* Label */}
              <View style={styles.labelContainer}>
                <Text style={styles.label}>{opt.label}</Text>
              </View>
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
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  card: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#1a1c1b',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: '#6c2f00',
  },
  image: {
    width: '100%',
    height: 204,
  },
  checkmark: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#ffffff',
    borderRadius: 12,
  },
  labelContainer: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  label: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 18,
    color: '#1a1c1b',
  },
})
