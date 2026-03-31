import { useState, useCallback } from 'react'
import {
  View,
  Text,
  Alert,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native'
import { useRouter, useFocusEffect } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Image } from 'expo-image'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { optimizeImageUrl } from '@/lib/image'
import { Fonts } from '@/constants/typography'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import { useRecetteStore } from '@/store/useRecetteStore'
import type { Soap, Order } from '@/types'

type SoapTab = 'mesSavons' | 'enregistres' | 'commandes'

const TAB_LABELS: Record<SoapTab, string> = {
  mesSavons: 'Mes savons',
  enregistres: 'Inspirations',
  commandes: 'Commandés',
}

const TABS = Object.keys(TAB_LABELS) as SoapTab[]

function getInitials(username: string): string {
  const parts = username.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return username.slice(0, 2).toUpperCase()
}

export default function ProfilScreen() {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const { session, profile } = useAuthStore()
  const [tab, setTab] = useState<SoapTab>('mesSavons')
  const [soaps, setSoaps] = useState<Soap[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [openCardId, setOpenCardId] = useState<string | null>(null)
  const router = useRouter()
  const { width } = useWindowDimensions()

  const fetchData = useCallback(async () => {
    if (!session) return
    setLoading(true)
    if (tab === 'mesSavons') {
      const { data } = await supabase
        .from('soaps')
        .select('*')
        .eq('user_id', session.user.id)
        .is('forked_from', null)
        .order('created_at', { ascending: false })
      setSoaps((data as Soap[]) ?? [])
    } else if (tab === 'enregistres') {
      const { data } = await supabase
        .from('soaps')
        .select('*')
        .eq('user_id', session.user.id)
        .not('forked_from', 'is', null)
        .order('created_at', { ascending: false })
      setSoaps((data as Soap[]) ?? [])
    } else {
      const { data } = await supabase
        .from('orders')
        .select('*, soap:soaps(*)')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
      setOrders((data as Order[]) ?? [])
    }
    setLoading(false)
  }, [session, tab])

  useFocusEffect(useCallback(() => { fetchData() }, [fetchData]))

  const handleDelete = async (soapId: string) => {
    await supabase.from('soaps').delete().eq('id', soapId)
    setSoaps(prev => prev.filter(s => s.id !== soapId))
  }

  const handleTogglePublic = async (soap: Soap) => {
    await supabase.from('soaps').update({ is_public: !soap.is_public }).eq('id', soap.id)
    fetchData()
  }

  const handleCommanderSavon = async (soap: Soap) => {
    if (!session) return
    const { useCartStore } = await import('@/store/useCartStore')
    const { addItem } = useCartStore.getState()
    await addItem(session.user.id, soap)
    router.push('/(tabs)/commander')
  }

  // ── Not logged in ────────────────────────────────────────────────────────────
  if (!session || !profile) {
    return (
      <View style={[styles.noAuthRoot, { backgroundColor: colors.background }]}>
        {/* Top header */}
        <View style={{ backgroundColor: colors.background }}>
          <View style={{ height: insets.top }} />
          <View style={[styles.appHeader, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
            <View style={styles.appHeaderLeft}>
              <Ionicons name="leaf-outline" size={20} color={colors.primary} />
              <Text style={[styles.appHeaderTitle, { color: colors.primary }]}>Mon Beau Savon</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/parametres' as any)}
              accessibilityRole="button"
              accessibilityLabel="Paramètres"
            >
              <Ionicons name="settings-outline" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.noAuth}>
          <View style={[styles.noAuthAvatar, { backgroundColor: colors.primary }]}>
            <Text style={[styles.noAuthAvatarText, { color: colors.buttonPrimaryText }]}>?</Text>
          </View>
          <Text style={[styles.noAuthTitle, { color: colors.text }]}>Pas encore connecté ?</Text>
          <Text style={[styles.noAuthSub, { color: colors.textSecondary }]}>Créez un compte pour sauvegarder vos savons.</Text>
          <TouchableOpacity
            style={[styles.loginBtn, { borderColor: colors.border }]}
            onPress={() => router.push('/auth/login')}
            accessibilityRole="button"
            accessibilityLabel="Se connecter"
          >
            <Text style={[styles.loginBtnText, { color: colors.primary }]}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  // ── Grid card width ──────────────────────────────────────────────────────────
  const cardWidth = (width - 16 * 2 - 16) / 2  // 2 cols, gap 16, paddingH 16

  // ── Soap grid card ───────────────────────────────────────────────────────────
  const renderSoapCard = ({ item, index }: { item: Soap; index: number }) => {
    const isLeft = index % 2 === 0
    return (
      <TouchableOpacity
        style={[
          styles.gridCard,
          {
            width: cardWidth,
            height: cardWidth * (140 / 170),
            backgroundColor: item.color ?? '#e8f3f1',
            marginRight: isLeft ? 16 : 0,
            marginBottom: 16,
          },
        ]}
        onPress={() => {
          if (openCardId === item.id) {
            setOpenCardId(null)
            return
          }
          router.push(`/savon/${item.id}`)
        }}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={openCardId === item.id ? `Fermer le menu de ${item.name}` : `Voir ${item.name}`}
      >
        {/* Image avec clipping indépendant du popover */}
        {item.image_url ? (
          <View style={styles.imageClip}>
            <Image
              source={optimizeImageUrl(item.image_url, 400)}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={150}
              recyclingKey={item.id}
            />
          </View>
        ) : null}

        {/* Public/Privé badge */}
        <View
          style={[
            styles.gridBadge,
            item.is_public
              ? { backgroundColor: '#dcfce7' }
              : { backgroundColor: colors.filterPillInactive },
          ]}
        >
          <Text
            style={[
              styles.gridBadgeText,
              item.is_public ? { color: '#15803d' } : { color: colors.textSecondary },
            ]}
          >
            {item.is_public ? 'Public' : 'Privé'}
          </Text>
        </View>

        {/* Bouton "..." */}
        <TouchableOpacity
          style={styles.menuBtn}
          onPress={() => setOpenCardId(openCardId === item.id ? null : item.id)}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Options du savon"
        >
          <Ionicons name="ellipsis-horizontal" size={16} color={colors.text} />
        </TouchableOpacity>

        {/* Popover inline */}
        {openCardId === item.id && (
          <View style={[styles.popover, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TouchableOpacity
              style={styles.popoverItem}
              onPress={() => {
                setOpenCardId(null)
                const { setRecette } = useRecetteStore.getState()
                setRecette({
                  ingredients: item.ingredients,
                  format: item.format,
                  body_zone: item.body_zone,
                  skin_type: 'normale',
                  target_problem: item.target_problem || 'aucun',
                  scent_profile: item.scent_profile || 'neutre',
                  color: item.color || '#F5F0E8',
                  shape: item.shape,
                  mode: item.mode,
                  texture: item.texture || 'lisse',
                  mousse: item.mousse || 'moussant',
                })
                router.push({ pathname: '/(tabs)/creer', params: { step: 'flacon', copyName: item.forked_from ? item.name : `Copie de ${item.name}` } })
              }}
            >
              <Ionicons name="color-wand-outline" size={15} color={colors.text} />
              <Text style={[styles.popoverLabel, { color: colors.text }]}>{item.forked_from ? 'Personnaliser' : 'Créer une variante'}</Text>
            </TouchableOpacity>

            {!item.forked_from && (
              <>
                <View style={[styles.popoverSep, { backgroundColor: colors.border }]} />
                <TouchableOpacity
                  style={styles.popoverItem}
                  onPress={() => {
                    setOpenCardId(null)
                    handleTogglePublic(item)
                  }}
                >
                  <Ionicons
                    name={item.is_public ? 'eye-off-outline' : 'eye-outline'}
                    size={15}
                    color={colors.text}
                  />
                  <Text style={[styles.popoverLabel, { color: colors.text }]}>
                    {item.is_public ? 'Priver' : 'Rendre public'}
                  </Text>
                </TouchableOpacity>
              </>
            )}

            <View style={[styles.popoverSep, { backgroundColor: colors.border }]} />

            <TouchableOpacity
              style={styles.popoverItem}
              onPress={() => {
                setOpenCardId(null)
                Alert.alert(
                  'Supprimer ce savon ?',
                  'Cette action est irréversible.',
                  [
                    { text: 'Annuler', style: 'cancel' },
                    { text: 'Supprimer', style: 'destructive', onPress: () => handleDelete(item.id) },
                  ]
                )
              }}
            >
              <Ionicons name="trash-outline" size={15} color={colors.danger} />
              <Text style={[styles.popoverLabel, { color: colors.danger }]}>Supprimer</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Bottom overlay */}
        <View style={styles.gridOverlay}>
          <View style={styles.gridOverlayInner}>
            <Text style={[styles.gridSoapName, { color: colors.primary }]} numberOfLines={2}>
              {item.name}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  // ── Order row ────────────────────────────────────────────────────────────────
  const renderOrderRow = ({ item }: { item: Order }) => (
    <View style={[styles.orderRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View
        style={[styles.colorDot, { backgroundColor: item.soap?.color ?? '#F5F0E8' }]}
      />
      <View style={styles.orderInfo}>
        <Text style={[styles.orderName, { color: colors.text }]}>{item.soap?.name ?? '—'}</Text>
        <Text style={[styles.orderMeta, { color: colors.textSecondary }]}>
          Taille {item.size} · {item.quantity} savon{item.quantity > 1 ? 's' : ''} ·{' '}
          {new Date(item.created_at).toLocaleDateString('fr-FR')}
        </Text>
      </View>
      <View style={styles.statusBadge}>
        <Text style={styles.statusText}>Confirmé</Text>
      </View>
    </View>
  )

  // ── Render ───────────────────────────────────────────────────────────────────
  const isGrid = tab !== 'commandes'
  const listData = (tab === 'commandes' ? orders : soaps) as Array<Soap | Order>

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* ── App header ── */}
      <View style={{ backgroundColor: colors.background }}>
        <View style={{ height: insets.top }} />
        <View style={[styles.appHeader, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
          <View style={styles.appHeaderLeft}>
            <Ionicons name="leaf-outline" size={20} color={colors.primary} />
            <Text style={[styles.appHeaderTitle, { color: colors.primary }]}>Mon Beau Savon</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/parametres' as any)}
            accessibilityRole="button"
            accessibilityLabel="Paramètres"
          >
            <Ionicons name="settings-outline" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        key={tab === 'commandes' ? 'single' : 'double'}
        data={listData}
        keyExtractor={item => item.id}
        numColumns={isGrid ? 2 : 1}
        columnWrapperStyle={isGrid ? styles.columnWrapper : undefined}
        contentContainerStyle={[
          styles.listContent,
          isGrid && { paddingHorizontal: 16, paddingTop: 32 },
          !isGrid && { paddingHorizontal: 16, paddingTop: 16 },
        ]}
        showsVerticalScrollIndicator={false}
        onScrollBeginDrag={() => setOpenCardId(null)}
        ListHeaderComponent={
          <>
            {/* ── Profile section ── */}
            <View style={styles.profileSection}>
              {/* Avatar */}
              <View style={styles.avatarWrapper}>
                <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                  <Text style={[styles.avatarInitials, { color: colors.buttonPrimaryText }]}>
                    {getInitials(profile.username)}
                  </Text>
                </View>
              </View>

              <Text style={[styles.username, { color: colors.text }]}>@{profile.username}</Text>
              <Text style={[styles.email, { color: colors.textSecondary }]}>{profile.email}</Text>
            </View>

            {/* ── Divider ── */}
            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* ── Tabs bar ── */}
            <View style={[styles.tabsBar, { borderBottomColor: colors.border }]}>
              {TABS.map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.tabItem, tab === t && { borderBottomColor: colors.primary }]}
                  onPress={() => setTab(t)}
                  accessibilityRole="tab"
                  accessibilityLabel={TAB_LABELS[t]}
                  accessibilityState={{ selected: tab === t }}
                >
                  <Text style={[
                    styles.tabLabel,
                    { color: colors.textSecondary },
                    tab === t && { fontFamily: Fonts.heading, color: colors.primary, opacity: 1 },
                  ]}>
                    {TAB_LABELS[t]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {loading && (
              <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
            )}
          </>
        }
        ListEmptyComponent={
          !loading ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {tab === 'commandes' ? 'Aucune commande' : 'Aucun savon dans cet onglet'}
            </Text>
          ) : null
        }
        renderItem={
          isGrid
            ? (renderSoapCard as any)
            : (renderOrderRow as any)
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },

  // ── App header ───────────────────────────────────────────────────────────────
  appHeader: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    zIndex: 10,
  },
  appHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  appHeaderTitle: {
    fontFamily: Fonts.heading,
    fontSize: 18,
    letterSpacing: -0.45,
  },

  // ── Profile section ──────────────────────────────────────────────────────────
  profileSection: {
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 24,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: Fonts.heading,
    fontSize: 24,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  username: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  email: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    opacity: 0.7,
  },

  // ── Divider ──────────────────────────────────────────────────────────────────
  divider: {
    height: 1,
    opacity: 0.5,
  },

  // ── Tabs bar ─────────────────────────────────────────────────────────────────
  tabsBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    borderBottomWidth: 1,
    marginBottom: 24,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    opacity: 0.6,
  },

  // ── List ─────────────────────────────────────────────────────────────────────
  listContent: {
    paddingBottom: 48,
  },
  columnWrapper: {
    // columns are aligned manually via marginRight on left items
  },
  emptyText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    textAlign: 'center',
    marginTop: 40,
    opacity: 0.7,
  },

  // ── Soap grid card ────────────────────────────────────────────────────────────
  gridCard: {
    borderRadius: 12,
    position: 'relative',
  },
  imageClip: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gridBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    zIndex: 1,
  },
  gridBadgeText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    letterSpacing: -0.5,
  },
  menuBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  popover: {
    position: 'absolute',
    top: 40,
    left: 8,
    right: 8,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 99,
  },
  popoverItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  popoverLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
  },
  popoverSep: {
    height: StyleSheet.hairlineWidth,
  },
  gridOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  gridOverlayInner: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  gridSoapName: {
    fontFamily: Fonts.heading,
    fontSize: 13,
    textAlign: 'center',
  },

  // ── Order row ─────────────────────────────────────────────────────────────────
  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    gap: 10,
  },
  colorDot: {
    width: 38,
    height: 38,
    borderRadius: 19,
    flexShrink: 0,
  },
  orderInfo: {
    flex: 1,
  },
  orderName: {
    fontFamily: Fonts.headingSemiBold,
    fontSize: 15,
  },
  orderMeta: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: '#e8f5e9',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  statusText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 12,
    color: '#27AE60',
  },

  // ── Not logged in ─────────────────────────────────────────────────────────────
  noAuthRoot: {
    flex: 1,
  },
  noAuth: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  noAuthAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  noAuthAvatarText: {
    fontFamily: Fonts.heading,
    fontSize: 28,
  },
  noAuthTitle: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    textAlign: 'center',
  },
  noAuthSub: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    textAlign: 'center',
    opacity: 0.7,
  },
  loginBtn: {
    borderWidth: 1,
    borderRadius: 9999,
    paddingVertical: 14,
    paddingHorizontal: 40,
    marginTop: 8,
  },
  loginBtnText: {
    fontFamily: Fonts.heading,
    fontSize: 16,
  },
})
