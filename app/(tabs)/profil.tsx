import { useState, useCallback } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native'
import { useRouter, useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/useAuthStore'
import type { Soap, Order } from '@/types'

type SoapTab = 'mesSavons' | 'enregistres' | 'commandes'

const TAB_LABELS: Record<SoapTab, string> = {
  mesSavons: 'Mes savons',
  enregistres: 'Enregistrés',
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
  const { session, profile } = useAuthStore()
  const [tab, setTab] = useState<SoapTab>('mesSavons')
  const [soaps, setSoaps] = useState<Soap[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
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
      <View style={styles.noAuthRoot}>
        {/* Top header */}
        <View style={styles.appHeader}>
          <View style={styles.appHeaderLeft}>
            <Ionicons name="leaf-outline" size={20} color="#6c2f00" />
            <Text style={styles.appHeaderTitle}>Mon Beau Savon</Text>
          </View>
          <Ionicons name="settings-outline" size={20} color="#1a1c1b" />
        </View>

        <View style={styles.noAuth}>
          <View style={styles.noAuthAvatar}>
            <Text style={styles.noAuthAvatarText}>?</Text>
          </View>
          <Text style={styles.noAuthTitle}>Pas encore connecté ?</Text>
          <Text style={styles.noAuthSub}>Créez un compte pour sauvegarder vos savons.</Text>
          <TouchableOpacity
            style={styles.loginBtn}
            onPress={() => router.push('/auth/login')}
            accessibilityRole="button"
          >
            <Text style={styles.loginBtnText}>Se connecter</Text>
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
        onPress={() => router.push(`/savon/${item.id}`)}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={`Voir ${item.name}`}
      >
        {/* Public/Privé badge */}
        <View
          style={[
            styles.gridBadge,
            item.is_public
              ? { backgroundColor: '#dcfce7' }
              : { backgroundColor: '#e7e5e4' },
          ]}
        >
          <Text
            style={[
              styles.gridBadgeText,
              item.is_public ? { color: '#15803d' } : { color: '#57534e' },
            ]}
          >
            {item.is_public ? 'Public' : 'Privé'}
          </Text>
        </View>

        {/* Bottom overlay */}
        <View style={styles.gridOverlay}>
          <View style={styles.gridOverlayInner}>
            <Text style={styles.gridSoapName} numberOfLines={2}>
              {item.name}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  // ── Order row ────────────────────────────────────────────────────────────────
  const renderOrderRow = ({ item }: { item: Order }) => (
    <View style={styles.orderRow}>
      <View
        style={[styles.colorDot, { backgroundColor: item.soap?.color ?? '#F5F0E8' }]}
      />
      <View style={styles.orderInfo}>
        <Text style={styles.orderName}>{item.soap?.name ?? '—'}</Text>
        <Text style={styles.orderMeta}>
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
    <View style={styles.root}>
      {/* ── App header ── */}
      <View style={styles.appHeader}>
        <View style={styles.appHeaderLeft}>
          <Ionicons name="leaf-outline" size={20} color="#6c2f00" />
          <Text style={styles.appHeaderTitle}>Mon Beau Savon</Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/parametres' as any)}
          accessibilityRole="button"
          accessibilityLabel="Paramètres"
        >
          <Ionicons name="settings-outline" size={20} color="#1a1c1b" />
        </TouchableOpacity>
      </View>

      <FlatList
        key={tab === 'commandes' ? 'single' : 'double'}
        data={listData}
        keyExtractor={item => item.id}
        numColumns={isGrid ? 2 : 1}
        columnWrapperStyle={isGrid ? styles.columnWrapper : undefined}
        contentContainerStyle={[
          styles.listContent,
          isGrid && { paddingHorizontal: 16, paddingTop: 24 },
          !isGrid && { paddingHorizontal: 16, paddingTop: 16 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* ── Profile section ── */}
            <View style={styles.profileSection}>
              {/* Avatar */}
              <View style={styles.avatarWrapper}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarInitials}>
                    {getInitials(profile.username)}
                  </Text>
                </View>
                {/* Edit badge */}
                <View style={styles.editBadge}>
                  <Ionicons name="pencil" size={9} color="#6c2f00" />
                </View>
              </View>

              <Text style={styles.username}>@{profile.username}</Text>
              <Text style={styles.email}>{profile.email}</Text>
            </View>

            {/* ── Divider ── */}
            <View style={styles.divider} />

            {/* ── Tabs bar ── */}
            <View style={styles.tabsBar}>
              {TABS.map(t => (
                <TouchableOpacity
                  key={t}
                  style={[styles.tabItem, tab === t && styles.tabItemActive]}
                  onPress={() => setTab(t)}
                  accessibilityRole="tab"
                  accessibilityLabel={TAB_LABELS[t]}
                  accessibilityState={{ selected: tab === t }}
                >
                  <Text style={[styles.tabLabel, tab === t && styles.tabLabelActive]}>
                    {TAB_LABELS[t]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {loading && (
              <ActivityIndicator style={{ marginTop: 40 }} color="#8b4513" />
            )}
          </>
        }
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.emptyText}>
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
    backgroundColor: '#f9f9f7',
  },

  // ── App header ───────────────────────────────────────────────────────────────
  appHeader: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(249,249,247,0.8)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0d8d0',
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
    color: '#6c2f00',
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
    backgroundColor: '#8b4513',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: Fonts.heading,
    fontSize: 24,
    color: '#ffffff',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(218,194,182,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  username: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    color: '#1a1c1b',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  email: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: '#54433a',
    opacity: 0.7,
  },

  // ── Divider ──────────────────────────────────────────────────────────────────
  divider: {
    height: 1,
    backgroundColor: '#e0d8d0',
    opacity: 0.5,
  },

  // ── Tabs bar ─────────────────────────────────────────────────────────────────
  tabsBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e6',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#6c2f00',
  },
  tabLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: '#54433a',
    opacity: 0.6,
  },
  tabLabelActive: {
    fontFamily: Fonts.heading,
    fontSize: 13,
    color: '#8b4513',
    opacity: 1,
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
    color: '#54433a',
    textAlign: 'center',
    marginTop: 40,
    opacity: 0.7,
  },

  // ── Soap grid card ────────────────────────────────────────────────────────────
  gridCard: {
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  gridBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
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
    color: '#6c2f00',
    textAlign: 'center',
  },

  // ── Order row ─────────────────────────────────────────────────────────────────
  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0d8d0',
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
    color: '#1a1c1b',
  },
  orderMeta: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: '#54433a',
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
    backgroundColor: '#f9f9f7',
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
    backgroundColor: '#8b4513',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  noAuthAvatarText: {
    fontFamily: Fonts.heading,
    fontSize: 28,
    color: '#ffffff',
  },
  noAuthTitle: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    color: '#1a1c1b',
    textAlign: 'center',
  },
  noAuthSub: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    color: '#54433a',
    textAlign: 'center',
    opacity: 0.7,
  },
  loginBtn: {
    borderWidth: 1,
    borderColor: '#e0d8d0',
    borderRadius: 9999,
    paddingVertical: 14,
    paddingHorizontal: 40,
    marginTop: 8,
  },
  loginBtnText: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: '#6c2f00',
  },
})
