import { View, Text, TouchableOpacity, Image, StyleSheet, ScrollView } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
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
  const colors = useColors()
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.primary }]}>
        {'Choisissez votre\ntexture signature'}
      </Text>
      <View style={styles.row}>
        {OPTIONS.map(opt => {
          const isSelected = selected === opt.value
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.card,
                { backgroundColor: colors.surface, shadowColor: colors.text },
                isSelected && { borderWidth: 2, borderColor: colors.primary },
              ]}
              onPress={() => onSelect(opt.value)}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
            >
              <Image source={opt.image} style={styles.image} resizeMode="cover" />

              {/* Checkmark overlay */}
              {isSelected && (
                <View style={[styles.checkmark, { backgroundColor: colors.surface }]}>
                  <Ionicons name="checkmark-circle" size={25} color={colors.primary} />
                </View>
              )}

              {/* Label */}
              <View style={styles.labelContainer}>
                <Text style={[styles.label, { color: colors.text }]}>{opt.label}</Text>
              </View>
            </TouchableOpacity>
          )
        })}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 120,
  },
  title: {
    fontFamily: Fonts.headingExtraBold,
    fontSize: 36,
    textAlign: 'center',
    marginBottom: 32,
    letterSpacing: -0.9,
    lineHeight: 45,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  card: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
  },
  image: {
    width: '100%',
    height: 204,
  },
  checkmark: {
    position: 'absolute',
    top: 10,
    right: 10,
    borderRadius: 12,
  },
  labelContainer: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  label: {
    fontFamily: Fonts.heading,
    fontSize: 18,
  },
})
