import { useState, useEffect } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native'
import { Image } from 'expo-image'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import type { Soap } from '@/types'

const H_PAD = Spacing.md
const GAP = Spacing.sm2

export default function FeedListScreen() {
  const { type } = useLocalSearchParams<{ type: string }>()
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { width } = useWindowDimensions()
  const [soaps, setSoaps] = useState<Soap[]>([])
  const [loading, setLoading] = useState(false)

  const isTendances = type === 'tendances'
  const title = isTendances ? 'Tendances' : 'Récents'
  const cardWidth = (width - H_PAD * 2 - GAP) / 2

  useEffect(() => {
    const fetchSoaps = async () => {
      setLoading(true)
      const base = supabase
        .from('soaps')
        .select('*, profiles!soaps_user_id_fkey(username, avatar_url)')
        .eq('is_public', true)

      const { data } = await (isTendances
        ? base.order('fork_count', { ascending: false })
        : base.order('created_at', { ascending: false })
      ).limit(60)

      setSoaps((data as Soap[]) ?? [])
      setLoading(false)
    }
    fetchSoaps()
  }, [type])

  const renderItem = ({ item, index }: { item: Soap; index: number }) => {
    const isLeft = index % 2 === 0
    return (
      <TouchableOpacity
        style={[
          styles.card,
          {
            width: cardWidth,
            height: cardWidth * 1.3,
            backgroundColor: item.color ?? '#e8f3f1',
            marginRight: isLeft ? GAP : 0,
            marginBottom: GAP,
          },
        ]}
        onPress={() => router.push(`/savon/${item.id}`)}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={`Voir ${item.name}`}
      >
        {/* Image */}
        {item.image_url ? (
          <Image
            source={{ uri: item.image_url }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={item.id}
          />
        ) : null}

        {/* Stats badge */}
        <View style={[styles.badge, { backgroundColor: 'rgba(0,0,0,0.18)' }]}>
          <Ionicons name={isTendances ? 'git-branch-outline' : 'time-outline'} size={10} color="#fff" />
          <Text style={styles.badgeText}>
            {isTendances ? item.fork_count : new Date(item.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
          </Text>
        </View>

        {/* Name overlay */}
        <View style={styles.overlay}>
          <View style={styles.overlayInner}>
            <Text style={[styles.soapName, { color: colors.primary }]} numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={[styles.soapAuthor, { color: colors.textSecondary }]}>
              @{item.profiles?.username ?? '…'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={{ backgroundColor: colors.background }}>
        <View style={{ height: insets.top }} />
        <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Retour"
          >
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>{title}</Text>
          <View style={styles.backBtn} />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} />
      ) : (
        <FlatList
          data={soaps}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: colors.textSecondary }]}>Aucun savon</Text>
          }
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 36 },
  headerTitle: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    letterSpacing: -0.45,
  },
  loader: { marginTop: 48 },
  listContent: {
    paddingHorizontal: H_PAD,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  columnWrapper: {},
  card: {
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: 9999,
    paddingHorizontal: 7,
    paddingVertical: 3,
    zIndex: 1,
  },
  badgeText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 10,
    color: '#fff',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 8,
  },
  overlayInner: {
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  soapName: {
    fontFamily: Fonts.heading,
    fontSize: 12,
    lineHeight: 16,
  },
  soapAuthor: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    marginTop: 2,
  },
  empty: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    textAlign: 'center',
    marginTop: 40,
  },
})
