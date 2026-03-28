import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { Texture } from '@/types'

interface Props {
  onSelect: (texture: Texture) => void
  selected?: Texture
}

const OPTIONS: {
  value: Texture
  label: string
  desc: string
  recommended?: boolean
}[] = [
  {
    value: 'lisse',
    label: 'Lisse',
    desc: 'Sensation soyeuse et fondante, pour un soin d\'une douceur absolue.',
  },
  {
    value: 'exfoliant_leger',
    label: 'Légèrement exfoliant',
    desc: 'Grain de sable fin pour un réveil tonique et stimulant.',
    recommended: true,
  },
  {
    value: 'exfoliant_fort',
    label: 'Très exfoliant',
    desc: 'Éclats de graines concassées pour un gommage en profondeur.',
  },
]

function TextureIcon({ value, isSelected, colors }: { value: Texture; isSelected: boolean; colors: ReturnType<typeof import('@/constants/colors').useColors> }) {
  const iconColor = isSelected ? colors.primary : colors.textSecondary
  if (value === 'lisse') {
    return (
      <View style={styles.iconCircle}>
        <View style={[styles.iconCircleOutline, { borderColor: iconColor }]} />
      </View>
    )
  }
  if (value === 'exfoliant_leger') {
    return (
      <View style={styles.iconCircle}>
        <View style={styles.dotsWrap}>
          {[0, 1, 2, 3].map(i => (
            <View key={i} style={[styles.dot, { backgroundColor: iconColor }]} />
          ))}
        </View>
      </View>
    )
  }
  return (
    <View style={styles.iconCircle}>
      <View style={styles.linesWrap}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[styles.line, { backgroundColor: iconColor }]} />
        ))}
      </View>
    </View>
  )
}

export function StepTexture({ onSelect, selected }: Props) {
  const colors = useColors()
  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.primary }]}>Votre texture</Text>

      <View style={styles.list}>
        {OPTIONS.map(opt => {
          const isSelected = selected === opt.value
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
                isSelected && { borderColor: colors.primary, shadowColor: colors.primary },
              ]}
              onPress={() => onSelect(opt.value)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={opt.label}
            >
              {opt.recommended && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>RECOMMANDÉ</Text>
                </View>
              )}

              <TextureIcon value={opt.value} isSelected={isSelected} colors={colors} />

              <View style={styles.info}>
                <View style={styles.labelRow}>
                  <Text style={[styles.label, { color: colors.primary }]}>
                    {opt.label}
                  </Text>
                  {isSelected ? (
                    <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
                  ) : (
                    <View style={[styles.radio, { borderColor: colors.border }]} />
                  )}
                </View>
                <Text style={[styles.desc, { color: colors.textSecondary }]}>{opt.desc}</Text>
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
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 36,
    textAlign: 'center',
    letterSpacing: -0.9,
    lineHeight: 45,
    marginBottom: 32,
  },
  list: {
    gap: 16,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 21,
    gap: 20,
    borderWidth: 1,
    position: 'relative',
    overflow: 'visible',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 0,
  },

  badge: {
    position: 'absolute',
    top: -10,
    right: 24,
    backgroundColor: '#735c00',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    zIndex: 1,
  },
  badgeText: {
    fontFamily: Fonts.labelSemiBold,
    fontSize: 9,
    color: '#ffffff',
    letterSpacing: 0.9,
  },

  // Icon circle — 56px with border + inner shadow
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fdfcfb',
    borderWidth: 1,
    borderColor: '#f0ebe6',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconCircleOutline: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
  },
  dotsWrap: {
    width: 20,
    height: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    alignContent: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  linesWrap: {
    gap: 5,
    alignItems: 'center',
  },
  line: {
    width: 22,
    height: 2.5,
    borderRadius: 2,
    transform: [{ rotate: '-25deg' }],
  },

  info: { flex: 1 },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  label: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    lineHeight: 24,
    flex: 1,
  },
  desc: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 12,
    lineHeight: 20,
  },

  radio: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    flexShrink: 0,
  },
})
