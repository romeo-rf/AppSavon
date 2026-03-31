import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Image } from 'expo-image'
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import type { Soap, RecetteIngredient } from '@/types'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { optimizeImageUrl } from '@/lib/image'

const CARD_IMG_W = 200
const CARD_IMG_H = 200

export function MiniFlacon({ soap, width = CARD_IMG_W, height = CARD_IMG_H }: { soap: Soap; width?: number; height?: number }) {
  const isLiquide = soap.format === 'liquide'
  const W = width
  const H = height

  const bottlePath = `M ${W * 0.35} 0 L ${W * 0.65} 0 L ${W * 0.65} ${H * 0.15} L ${W} ${H * 0.25} L ${W} ${H} L 0 ${H} L 0 ${H * 0.25} L ${W * 0.35} ${H * 0.15} Z`

  let currentY = 0
  const couches = [...soap.ingredients].reverse().map((item: RecetteIngredient) => {
    const height = Math.max(6, (item.pct / 100) * H)
    const y = currentY
    currentY += height
    return { item, y, height }
  })

  return (
    <Svg width={W} height={H} accessibilityLabel="Visualisation des ingrédients">
      <Defs>
        <ClipPath id={`clip-${soap.id}`}>
          {isLiquide
            ? <Path d={bottlePath} />
            : <Rect x={0} y={0} width={W} height={H} />
          }
        </ClipPath>
      </Defs>
      <G clipPath={`url(#clip-${soap.id})`}>
        {couches.map(({ item, y, height: layerHeight }) => (
          <Rect
            key={item.ingredient.id}
            x={0} y={y} width={W} height={layerHeight}
            fill={item.ingredient.color_hex}
            opacity={0.9}
          />
        ))}
        {couches.length === 0 && (
          <Rect x={0} y={0} width={W} height={H} fill={soap.color ?? '#c4a882'} opacity={0.3} />
        )}
      </G>
    </Svg>
  )
}

interface Props { soap: Soap }

export function SavonCard({ soap }: Props) {
  const router = useRouter()
  const colors = useColors()

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface }]}
      onPress={() => router.push(`/savon/${soap.id}`)}
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={`Savon ${soap.name} par ${soap.profiles?.username ?? 'anonyme'}`}
    >
      {/* Image header */}
      <View style={[styles.imageHeader, { backgroundColor: soap.color ?? '#c4a882' }]}>
        {soap.image_url ? (
          <Image
            source={optimizeImageUrl(soap.image_url, 400)}
            style={styles.soapImage}
            contentFit="contain"
            cachePolicy="memory-disk"
            transition={150}
            recyclingKey={soap.id}
          />
        ) : (
          <MiniFlacon soap={soap} />
        )}
      </View>

      {/* Footer info */}
      <View style={styles.footer}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{soap.name}</Text>
        <Text style={[styles.username, { color: colors.textSecondary }]}>@{soap.profiles?.username ?? '...'}</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Ionicons name="heart" size={11} color={colors.textTertiary} />
            <Text style={[styles.statText, { color: colors.textTertiary }]}>{(soap as any).like_count ?? 0}</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="git-branch-outline" size={11} color={colors.textTertiary} />
            <Text style={[styles.statText, { color: colors.textTertiary }]}>{soap.fork_count}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 200,
    height: 285.5,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#1a1c1b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 2,
  },
  imageHeader: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soapImage: {
    width: '100%',
    height: '100%',
  },
  footer: {
    padding: Spacing.sm2,
    gap: 2,
  },
  name: {
    fontFamily: Fonts.heading,
    fontSize: 14,
    lineHeight: 20,
  },
  username: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm2,
    marginTop: Spacing.xs,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  statText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 11,
  },
})
