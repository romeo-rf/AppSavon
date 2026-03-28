import { View, Text, TouchableOpacity, Image, StyleSheet, ScrollView } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import type { BodyZone, SkinType, SkinTypeCheveux } from '@/types'

interface Props {
  zone: BodyZone
  onSelect: (skinType: SkinType | SkinTypeCheveux) => void
}

// Photos pour les types de peau principaux (null = placeholder jusqu'à ce que les images soient fournies)
const PEAU_PHOTOS: Partial<Record<SkinType, any>> = {
  seche: (() => { try { return require('../../../assets/images/peau-seche.png') } catch { return null } })(),
  normale: (() => { try { return require('../../../assets/images/peau-normale.png') } catch { return null } })(),
}

const SKIN_COLORS: Record<SkinType, string> = {
  seche: '#C8A87A',
  grasse: '#A8C4B0',
  mixte: '#B8B0C8',
  sensible: '#C8A8B0',
  normale: '#D4B896',
}

const OPTIONS_STANDARD: { value: SkinType; label: string; icon: string; desc?: string }[] = [
  { value: 'seche', label: 'Sèche', icon: 'water-outline', desc: 'Peau qui tiraille' },
  { value: 'grasse', label: 'Grasse', icon: 'water', desc: 'Excès de sébum' },
  { value: 'mixte', label: 'Mixte', icon: 'contrast-outline', desc: 'Zone T grasse' },
  { value: 'sensible', label: 'Sensible', icon: 'leaf-outline', desc: 'Rougeurs fréquentes' },
  { value: 'normale', label: 'Normale', icon: 'checkmark-circle-outline', desc: 'Équilibre parfait' },
]

const OPTIONS_CHEVEUX: { value: SkinTypeCheveux; label: string; icon: string }[] = [
  { value: 'sec', label: 'Sec', icon: 'water-outline' },
  { value: 'gras', label: 'Gras', icon: 'water' },
  { value: 'sensible', label: 'Sensible', icon: 'leaf-outline' },
  { value: 'fin', label: 'Fin', icon: 'remove-outline' },
  { value: 'epais', label: 'Épais', icon: 'reorder-three-outline' },
  { value: 'frises', label: 'Frisés', icon: 'git-branch-outline' },
  { value: 'boucles', label: 'Bouclés', icon: 'sync-outline' },
  { value: 'afro', label: 'Afro', icon: 'sparkles-outline' },
  { value: 'colores', label: 'Colorés', icon: 'color-palette-outline' },
  { value: 'lisses', label: 'Lisses', icon: 'remove-circle-outline' },
]

export function StepPeau({ zone, onSelect }: Props) {
  const isCheveux = zone === 'cheveux'
  const title = isCheveux ? 'Votre type de cheveux' : 'Votre peau'

  if (isCheveux) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.pillsGrid}>
          {OPTIONS_CHEVEUX.map(opt => (
            <TouchableOpacity
              key={opt.value}
              style={styles.pill}
              onPress={() => onSelect(opt.value as any)}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
              activeOpacity={0.75}
            >
              <Ionicons name={opt.icon as any} size={16} color="#6c2f00" />
              <Text style={styles.pillText}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    )
  }

  // Peau : 2×2 grid pour les 4 premiers + rangée finale pour Normale
  const grid = OPTIONS_STANDARD.slice(0, 4)
  const featured = OPTIONS_STANDARD[4] // Normale

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.grid}>
        {grid.map(opt => {
          const photo = PEAU_PHOTOS[opt.value] ?? null
          return (
            <TouchableOpacity
              key={opt.value}
              style={styles.card}
              onPress={() => onSelect(opt.value as any)}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
            >
              {photo ? (
                <Image source={photo} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
              ) : (
                <View style={[StyleSheet.absoluteFillObject, { backgroundColor: SKIN_COLORS[opt.value] }]} />
              )}
              <View style={styles.iconBadge}>
                <Ionicons name={opt.icon as any} size={18} color="#6c2f00" />
              </View>
              <Text style={styles.cardLabel}>{opt.label}</Text>
            </TouchableOpacity>
          )
        })}
      </View>

      {/* Normale — carte pleine largeur */}
      {featured && (() => {
        const photo = PEAU_PHOTOS[featured.value] ?? null
        return (
          <TouchableOpacity
            style={styles.featuredCard}
            onPress={() => onSelect(featured.value as any)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={featured.label}
          >
            {photo ? (
              <Image source={photo} style={styles.featuredImage} resizeMode="cover" />
            ) : (
              <View style={[styles.featuredImage, { backgroundColor: SKIN_COLORS[featured.value] }]} />
            )}
            <LinearGradient
              colors={['transparent', 'rgba(108,47,0,0.5)']}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.featuredContent}>
              <Text style={styles.featuredLabel}>{featured.label}</Text>
              {featured.desc && (
                <Text style={styles.featuredDesc}>{featured.desc.toUpperCase()}</Text>
              )}
            </View>
            <View style={styles.featuredCheck}>
              <Ionicons name="radio-button-on" size={22} color="#6c2f00" />
            </View>
          </TouchableOpacity>
        )
      })()}
    </ScrollView>
  )
}

const CARD_SIZE = 160

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 40,
  },
  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 36,
    color: '#6c2f00',
    textAlign: 'center',
    marginBottom: 24,
    letterSpacing: -0.9,
    lineHeight: 45,
  },

  // 2×2 grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
    marginBottom: 16,
  },
  card: {
    width: CARD_SIZE,
    height: CARD_SIZE,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#e8e0d8',
    justifyContent: 'flex-end',
    padding: 12,
  },
  iconBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLabel: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 16,
    color: '#1a1c1b',
  },

  // Normale full-width
  featuredCard: {
    borderRadius: 16,
    overflow: 'hidden',
    height: 80,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8e0d8',
  },
  featuredImage: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 100,
    height: '100%',
  },
  featuredContent: {
    marginLeft: 116,
    flex: 1,
  },
  featuredLabel: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 18,
    color: '#6c2f00',
  },
  featuredDesc: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 10,
    color: '#8c6050',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  featuredCheck: {
    marginRight: 16,
  },

  // Cheveux pills
  pillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 9999,
    backgroundColor: '#f0ebe5',
  },
  pillText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 13,
    color: '#54433a',
    lineHeight: 18,
  },
})
