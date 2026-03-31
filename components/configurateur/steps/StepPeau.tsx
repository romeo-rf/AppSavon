import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { BodyZone, SkinType, SkinTypeCheveux } from '@/types'

interface Props {
  zone: BodyZone
  onSelect: (skinType: SkinType | SkinTypeCheveux) => void
  selected?: SkinType | SkinTypeCheveux | null
}

const { width } = Dimensions.get('window')
const H_PAD = 24
const GAP = 12
const CARD_WIDTH_2 = (width - H_PAD * 2 - GAP) / 2
const CARD_WIDTH_3 = (width - H_PAD * 2 - GAP * 2) / 3
const CARD_HEIGHT = 130
const CARD_HEIGHT_3 = 110

const OPTIONS_STANDARD: { value: SkinType; label: string; icon: string; desc: string }[] = [
  { value: 'seche',    label: 'Sèche',    icon: 'water-outline',          desc: 'Peau qui tiraille' },
  { value: 'grasse',   label: 'Grasse',   icon: 'water',                  desc: 'Excès de sébum' },
  { value: 'mixte',    label: 'Mixte',    icon: 'contrast-outline',       desc: 'Zone T grasse' },
  { value: 'sensible', label: 'Sensible', icon: 'leaf-outline',           desc: 'Rougeurs fréquentes' },
  { value: 'normale',  label: 'Normale',  icon: 'checkmark-circle-outline', desc: 'Équilibre parfait' },
]

const OPTIONS_CHEVEUX: { value: SkinTypeCheveux; label: string; icon: string }[] = [
  { value: 'sec',      label: 'Sec',      icon: 'water-outline' },
  { value: 'gras',     label: 'Gras',     icon: 'water' },
  { value: 'sensible', label: 'Sensible', icon: 'leaf-outline' },
  { value: 'fin',      label: 'Fin',      icon: 'remove-outline' },
  { value: 'epais',    label: 'Épais',    icon: 'reorder-three-outline' },
  { value: 'frises',   label: 'Frisés',   icon: 'git-branch-outline' },
  { value: 'boucles',  label: 'Bouclés',  icon: 'sync-outline' },
  { value: 'afro',     label: 'Afro',     icon: 'sparkles-outline' },
  { value: 'colores',  label: 'Colorés',  icon: 'color-palette-outline' },
  { value: 'lisses',   label: 'Lisses',   icon: 'remove-circle-outline' },
]

export function StepPeau({ zone, onSelect, selected }: Props) {
  const colors = useColors()
  const isCheveux = zone === 'cheveux'
  const title = isCheveux ? 'Votre type\nde cheveux' : 'Votre peau'

  const cardSelected = (value: string) => selected === value

  if (isCheveux) {
    return (
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.primary }]}>{title}</Text>
        <View style={styles.grid3}>
          {OPTIONS_CHEVEUX.map((opt, i) => {
            const isSelected = cardSelected(opt.value)
            const isLast = i === OPTIONS_CHEVEUX.length - 1
            const isAloneOnRow = isLast && i % 3 === 0
            return (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.card3,
                  {
                    width: isAloneOnRow ? width - H_PAD * 2 : CARD_WIDTH_3,
                    backgroundColor: isSelected ? colors.primary + '18' : colors.surface,
                    borderColor: isSelected ? colors.primary : colors.border,
                    shadowColor: colors.text,
                  },
                ]}
                onPress={() => onSelect(opt.value as any)}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={opt.label}
              >
                <Ionicons name={opt.icon as any} size={24} color={colors.primary} />
                <Text style={[styles.card3Label, { color: colors.text }]}>{opt.label}</Text>
                {isSelected && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                  </View>
                )}
              </TouchableOpacity>
            )
          })}
        </View>
      </ScrollView>
    )
  }

  const grid = OPTIONS_STANDARD.slice(0, 4)
  const featured = OPTIONS_STANDARD[4]

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={[styles.title, { color: colors.primary }]}>{title}</Text>

      {/* 2×2 grid */}
      <View style={styles.grid2}>
        {grid.map(opt => {
          const isSelected = cardSelected(opt.value)
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.card,
                {
                  width: CARD_WIDTH_2,
                  backgroundColor: isSelected ? colors.primary + '18' : colors.surface,
                  borderColor: isSelected ? colors.primary : colors.border,
                  shadowColor: colors.text,
                },
              ]}
              onPress={() => onSelect(opt.value as any)}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
            >
              <Ionicons name={opt.icon as any} size={28} color={colors.primary} />
              <Text style={[styles.cardLabel, { color: colors.text }]}>{opt.label}</Text>
              <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>{opt.desc}</Text>
              {isSelected && (
                <View style={styles.checkmark}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                </View>
              )}
            </TouchableOpacity>
          )
        })}
      </View>

      {/* Normale — pleine largeur */}
      {featured && (() => {
        const isSelected = cardSelected(featured.value)
        return (
          <TouchableOpacity
            style={[
              styles.featuredCard,
              {
                backgroundColor: isSelected ? colors.primary + '18' : colors.surface,
                borderColor: isSelected ? colors.primary : colors.border,
                shadowColor: colors.text,
              },
            ]}
            onPress={() => onSelect(featured.value as any)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={featured.label}
          >
            <Ionicons name={featured.icon as any} size={28} color={colors.primary} />
            <View style={styles.featuredText}>
              <Text style={[styles.cardLabel, { color: colors.text }]}>{featured.label}</Text>
              <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>{featured.desc}</Text>
            </View>
            {isSelected && (
              <View style={styles.checkmark}>
                <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
              </View>
            )}
          </TouchableOpacity>
        )
      })()}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: H_PAD,
    paddingTop: 8,
    paddingBottom: 120,
  },
  title: {
    fontFamily: Fonts.headingExtraBold,
    fontSize: 36,
    textAlign: 'center',
    marginBottom: 24,
    letterSpacing: -0.9,
    lineHeight: 45,
  },

  // 2×2 grid
  grid2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
    marginBottom: GAP,
  },
  card: {
    height: CARD_HEIGHT,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    justifyContent: 'flex-end',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardLabel: {
    fontFamily: Fonts.heading,
    fontSize: 17,
    marginTop: 8,
  },
  cardDesc: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 12,
    marginTop: 2,
  },

  // Normale full-width
  featuredCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  featuredText: {
    flex: 1,
  },

  // 3-column grid (cheveux)
  grid3: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
  },
  card3: {
    height: CARD_HEIGHT_3,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  card3Label: {
    fontFamily: Fonts.heading,
    fontSize: 13,
    textAlign: 'center',
  },

  // Checkmark (shared)
  checkmark: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
})
