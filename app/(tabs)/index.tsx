import { useState, useEffect, useCallback } from 'react'
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ScrollView,
} from 'react-native'
import { useFocusEffect, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { Image } from 'expo-image'
import { supabase } from '@/lib/supabase'
import { MiniFlacon } from '@/components/communaute/SavonCard'
import { FiltresFeed } from '@/components/communaute/FiltresFeed'
import { optimizeImageUrl } from '@/lib/image'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import type { Soap } from '@/types'

const EMPTY_FILTRES = { format: '', body_zone: '', scent_profile: '', target_problem: '' }

const QUICK_FILTERS = [
  { label: 'Tous', value: '' },
  { label: 'Peau sèche', value: 'seche' },
  { label: 'Anti-acné', value: 'acne' },
  { label: 'Floral', value: 'floral' },
  { label: 'Boisé', value: 'boise' },
]

export default function FeedScreen() {
  const colors = useColors()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [search, setSearch] = useState('')
  const [filtres, setFiltres] = useState(EMPTY_FILTRES)
  const [activeQuickFilter, setActiveQuickFilter] = useState('')
  const [soaps, setSoaps] = useState<Soap[]>([])
  const [loading, setLoading] = useState(false)
  const [showFiltres, setShowFiltres] = useState(false)

  const fetchSoaps = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('soaps')
      .select('*, profiles!soaps_user_id_fkey(username, avatar_url)')
      .eq('is_public', true)

    if (search.trim()) {
      query = query.ilike('name', `%${search.trim()}%`)
    }
    if (filtres.format) query = query.eq('format', filtres.format)
    if (filtres.body_zone) query = query.eq('body_zone', filtres.body_zone)
    if (filtres.scent_profile) query = query.eq('scent_profile', filtres.scent_profile)
    if (filtres.target_problem) query = query.eq('target_problem', filtres.target_problem)

    query = query.order('fork_count', { ascending: false })

    const { data } = await query.limit(30)
    setSoaps((data as Soap[]) ?? [])
    setLoading(false)
  }, [search, filtres])

  useFocusEffect(useCallback(() => { fetchSoaps() }, [fetchSoaps]))
  useEffect(() => { fetchSoaps() }, [filtres])

  const handleQuickFilter = (value: string) => {
    setActiveQuickFilter(value)
    if (!value) {
      setFiltres(EMPTY_FILTRES)
    } else if (value === 'floral' || value === 'boise') {
      setFiltres({ ...EMPTY_FILTRES, scent_profile: value })
    } else {
      setFiltres({ ...EMPTY_FILTRES, target_problem: value })
    }
  }

  const activeFilterCount = Object.values(filtres).filter(Boolean).length

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Sticky header */}
      <View style={{ backgroundColor: colors.background }}>
        <View style={{ height: insets.top }} />
        <View style={[styles.header, { backgroundColor: colors.background }]}>
          <TouchableOpacity
            style={styles.headerIcon}
            accessibilityRole="button"
            accessibilityLabel="Rechercher"
          >
            <Ionicons name="search" size={18} color={colors.text} />
          </TouchableOpacity>
          <Text style={[Typography.appHeader, { color: colors.primary }]}>Mon Beau Savon</Text>
          <TouchableOpacity
            style={styles.headerIcon}
            onPress={() => router.push('/(tabs)/commander')}
            accessibilityRole="button"
            accessibilityLabel="Mon panier"
          >
            <Ionicons name="cart-outline" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchSoaps} tintColor={colors.primary} />
        }
        stickyHeaderIndices={[0]}
      >
        {/* Search bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.searchBar, { backgroundColor: colors.searchBg }]}>
            <Ionicons name="search" size={15} color={colors.textTertiary} />
            <TextInput
              style={[Typography.body, { color: colors.text, padding: 0, flex: 1 }]}
              placeholder="Rechercher un savon ou un créateur..."
              placeholderTextColor={colors.textTertiary}
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={fetchSoaps}
              returnKeyType="search"
              accessibilityLabel="Rechercher des savons"
            />
          </View>
        </View>

        {/* Quick filter pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.pillsScroll}
          contentContainerStyle={styles.pillsContent}
        >
          {QUICK_FILTERS.map((f, index) => (
            <Chip
              key={f.value}
              label={f.label}
              selected={activeQuickFilter === f.value}
              onPress={() => handleQuickFilter(f.value)}
              accessibilityLabel={`Filtre ${f.label}`}
              style={index === 0 ? styles.pillFirst : undefined}
            />
          ))}

          {/* Advanced filters toggle */}
          <TouchableOpacity
            style={[
              styles.pill,
              {
                backgroundColor:
                  activeFilterCount > 0 ? colors.filterPillActive : colors.filterPillInactive,
              },
            ]}
            onPress={() => setShowFiltres(v => !v)}
            accessibilityRole="button"
            accessibilityLabel={`Filtres avancés${activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}`}
          >
            <Ionicons
              name="options-outline"
              size={12}
              color={activeFilterCount > 0 ? colors.buttonPrimaryText : colors.filterPillTextInactive}
            />
            <Text
              style={[
                styles.pillText,
                {
                  color: activeFilterCount > 0 ? colors.buttonPrimaryText : colors.filterPillTextInactive,
                  fontFamily: activeFilterCount > 0 ? Fonts.bodyBold : Fonts.bodyMedium,
                  marginLeft: 4,
                },
              ]}
            >
              {activeFilterCount > 0 ? `Filtres (${activeFilterCount})` : 'Filtres'}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Advanced filters panel */}
        {showFiltres && (
          <FiltresFeed filtres={filtres} onChange={f => { setFiltres(f); setActiveQuickFilter('') }} />
        )}

        {/* CTA Card */}
        <TouchableOpacity
          style={[styles.ctaCard, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/(tabs)/creer')}
          activeOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel="Créez votre savon idéal"
        >
          <Text style={styles.ctaLabel}>L'ATELIER DE COSMÉTIQUE</Text>
          <Text style={styles.ctaTitle}>Créez Votre{'\n'}Savon Idéal</Text>
          <Text style={styles.ctaSubtitle}>Étape par étape</Text>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => router.push('/(tabs)/creer')}
            accessibilityRole="button"
            accessibilityLabel="Commencer à créer un savon"
          >
            <Text style={styles.ctaButtonText}>Commencer</Text>
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Tendances section */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Tendances</Text>
          <TouchableOpacity
            onPress={() => router.push('/feed-list?type=tendances' as any)}
            accessibilityRole="button"
            accessibilityLabel="Voir tout les tendances"
          >
            <Text style={[styles.sectionLink, { color: colors.primary }]}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {soaps
            .slice()
            .sort((a, b) => b.fork_count - a.fork_count)
            .slice(0, 10)
            .map(item => (
              <TouchableOpacity
                key={item.id}
                style={[styles.feedCard, { backgroundColor: item.color ?? '#e8f3f1' }]}
                onPress={() => router.push(`/savon/${item.id}`)}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={`Voir ${item.name}`}
              >
                {item.image_url ? (
                  <Image
                    source={optimizeImageUrl(item.image_url, 320)}
                    style={styles.feedImage}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    transition={150}
                    recyclingKey={item.id}
                  />
                ) : (
                  <MiniFlacon soap={item} width={160} height={208} />
                )}
                <View style={[styles.feedBadge, { backgroundColor: 'rgba(0,0,0,0.18)' }]}>
                  <Ionicons name="git-branch-outline" size={10} color="#fff" />
                  <Text style={styles.feedBadgeText}>{item.fork_count}</Text>
                </View>
                <View style={styles.feedOverlay}>
                  <View style={styles.feedOverlayInner}>
                    <Text style={[styles.feedName, { color: colors.primary }]} numberOfLines={2}>{item.name}</Text>
                    <Text style={[styles.feedAuthor, { color: colors.textSecondary }]}>@{item.profiles?.username ?? '…'}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
        </ScrollView>

        {/* Récents section */}
        <View style={[styles.sectionHeader, { marginTop: Spacing.lg }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Récents</Text>
          <TouchableOpacity
            onPress={() => router.push('/feed-list?type=recents' as any)}
            accessibilityRole="button"
            accessibilityLabel="Voir tous les récents"
          >
            <Text style={[styles.sectionLink, { color: colors.primary }]}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {soaps
            .slice()
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            .slice(0, 10)
            .map(item => (
              <TouchableOpacity
                key={item.id}
                style={[styles.feedCard, { backgroundColor: item.color ?? '#e8f3f1' }]}
                onPress={() => router.push(`/savon/${item.id}`)}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={`Voir ${item.name}`}
              >
                {item.image_url ? (
                  <Image
                    source={optimizeImageUrl(item.image_url, 320)}
                    style={styles.feedImage}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    transition={150}
                    recyclingKey={item.id}
                  />
                ) : (
                  <MiniFlacon soap={item} width={160} height={208} />
                )}
                <View style={[styles.feedBadge, { backgroundColor: 'rgba(0,0,0,0.18)' }]}>
                  <Ionicons name="time-outline" size={10} color="#fff" />
                  <Text style={styles.feedBadgeText}>
                    {new Date(item.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                  </Text>
                </View>
                <View style={styles.feedOverlay}>
                  <View style={styles.feedOverlayInner}>
                    <Text style={[styles.feedName, { color: colors.primary }]} numberOfLines={2}>{item.name}</Text>
                    <Text style={[styles.feedAuthor, { color: colors.textSecondary }]}>@{item.profiles?.username ?? '…'}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
        </ScrollView>

        {/* Empty state */}
        {!loading && soaps.length === 0 && (
          <EmptyState
            title="Aucun savon trouvé"
            description="Soyez le premier à publier !"
          />
        )}

        <View style={styles.bottomPad} />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    height: 64,
  },
  headerIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Search bar (sticky wrapper)
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm2,
    borderRadius: 20,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm2,
  },

  // Pills
  pillsScroll: {
    marginTop: 4,
  },
  pillsContent: {
    paddingRight: Spacing.lg,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  pillFirst: {
    marginLeft: Spacing.lg,
  },
  pill: {
    height: 32,
    borderRadius: 9999,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  pillText: {
    fontSize: 12,
    lineHeight: 16,
  },

  // CTA Card
  ctaCard: {
    borderRadius: 32,
    padding: Spacing.lg,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
  ctaLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  ctaTitle: {
    fontFamily: Fonts.headingExtraBold,
    fontSize: 24,
    color: '#ffffff',
    lineHeight: 27.6,
    marginBottom: Spacing.md2,
  },
  ctaSubtitle: {
    fontFamily: Fonts.bodyRegular,
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    marginBottom: Spacing.md2,
    marginTop: -12,
  },
  ctaButton: {
    backgroundColor: '#ffdea5',
    borderRadius: 9999,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md2,
    alignItems: 'center',
  },
  ctaButtonText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: '#261900',
  },

  // Sections
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.sectionTitle,
  },
  sectionLink: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
  },

  // Horizontal cards
  horizontalList: {
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.sm,
    gap: Spacing.sm2,
  },

  // Feed-style cards (matching feed-list.tsx)
  feedCard: {
    width: 160,
    height: 208,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  feedImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 160,
    height: 208,
  },
  feedBadge: {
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
  feedBadgeText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 10,
    color: '#fff',
  },
  feedOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 8,
  },
  feedOverlayInner: {
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  feedName: {
    fontFamily: Fonts.heading,
    fontSize: 12,
    lineHeight: 16,
  },
  feedAuthor: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 10,
    marginTop: 2,
  },

  bottomPad: {
    height: 40,
  },
})
