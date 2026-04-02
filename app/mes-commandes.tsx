import { useState, useCallback } from 'react'
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native'
import { useRouter, useFocusEffect } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { supabase } from '@/lib/supabase'
import { useColors } from '@/constants/colors'
import { Fonts, Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import { useAuthStore } from '@/store/useAuthStore'
import type { Order, OrderGroup } from '@/types'

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; icon: string; bg: string; color: string }> = {
  pending:   { label: 'En attente',  icon: 'time-outline',            bg: '#FFF8E1', color: '#F57F17' },
  confirmed: { label: 'Confirmée',   icon: 'checkmark-circle-outline', bg: '#E8F5E9', color: '#2E7D32' },
  shipped:   { label: 'Expédiée',    icon: 'bicycle-outline',          bg: '#E3F2FD', color: '#1565C0' },
  delivered: { label: 'Livrée',      icon: 'home-outline',             bg: '#E8F5E9', color: '#1B5E20' },
  cancelled: { label: 'Annulée',     icon: 'close-circle-outline',     bg: '#FFEBEE', color: '#C62828' },
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
}

const SIZE_PRICE: Record<string, number> = { S: 8, M: 12, L: 18 }

function itemTotal(size: string, qty: number) {
  return (SIZE_PRICE[size] ?? 10) * qty
}

function formatEur(amount: number) {
  return amount.toFixed(2).replace('.', ',') + ' €'
}

// ── Group rows by group_id ────────────────────────────────────────────────────
function groupOrders(rows: Order[]): OrderGroup[] {
  const map = new Map<string, OrderGroup>()
  for (const row of rows) {
    if (!map.has(row.group_id)) {
      map.set(row.group_id, {
        group_id: row.group_id,
        created_at: row.created_at,
        status: row.status,
        address: row.address,
        items: [],
      })
    }
    map.get(row.group_id)!.items.push(row)
  }
  return Array.from(map.values())
}

// ── Order group card ──────────────────────────────────────────────────────────
function OrderCard({ group }: { group: OrderGroup }) {
  const colors = useColors()
  const router = useRouter()
  const [expanded, setExpanded] = useState(false)

  const status = STATUS_CONFIG[group.status] ?? STATUS_CONFIG.confirmed
  const total = group.items.reduce((sum, i) => sum + itemTotal(i.size, i.quantity), 0)
  const totalItems = group.items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {/* ── Header ── */}
      <TouchableOpacity
        style={styles.cardHeader}
        onPress={() => setExpanded(e => !e)}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`Commande du ${formatDate(group.created_at)}`}
      >
        <View style={[styles.iconWrap, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="bag-outline" size={18} color={colors.primary} />
        </View>

        <View style={styles.cardInfo}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            {group.items.length} savon{group.items.length > 1 ? 's' : ''}
          </Text>
          <Text style={[styles.cardDate, { color: colors.textTertiary }]}>
            {formatDate(group.created_at)}
          </Text>
        </View>

        <View style={styles.cardRight}>
          <Text style={[styles.price, { color: colors.primary }]}>{formatEur(total)}</Text>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={colors.textTertiary}
          />
        </View>
      </TouchableOpacity>

      {/* ── Status + qty ── */}
      <View style={styles.statusRow}>
        <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
          <Ionicons name={status.icon as any} size={12} color={status.color} />
          <Text style={[styles.statusLabel, { color: status.color }]}>{status.label}</Text>
        </View>
        <Text style={[styles.qty, { color: colors.textTertiary }]}>
          {totalItems} article{totalItems > 1 ? 's' : ''}
        </Text>
      </View>

      {/* ── Expanded ── */}
      {expanded && (
        <View style={[styles.detail, { borderTopColor: colors.border }]}>

          {/* Items list */}
          <View style={styles.detailSection}>
            {group.items.map((item, idx) => (
              <View key={item.id}>
                {idx > 0 && <View style={[styles.itemDivider, { backgroundColor: colors.border }]} />}
                <TouchableOpacity
                  style={styles.itemRow}
                  onPress={() => item.soap && router.push(`/savon/${item.soap.id}`)}
                  activeOpacity={item.soap ? 0.7 : 1}
                >
                  <View style={[styles.swatch, { backgroundColor: item.soap?.color ?? colors.primaryLight }]}>
                    <Ionicons name="leaf-outline" size={13} color={colors.primary} />
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>
                      {item.soap?.name ?? 'Savon'}
                    </Text>
                    <Text style={[styles.itemMeta, { color: colors.textTertiary }]}>
                      Taille {item.size} · Qté {item.quantity}
                    </Text>
                  </View>
                  <Text style={[styles.itemPrice, { color: colors.textSecondary }]}>
                    {formatEur(itemTotal(item.size, item.quantity))}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Total */}
          <View style={[styles.totalRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Total</Text>
            <Text style={[styles.totalAmount, { color: colors.primary }]}>{formatEur(total)}</Text>
          </View>

          {/* Shipping address */}
          {group.address && (
            <View style={[styles.addressSection, { borderTopColor: colors.border }]}>
              <View style={styles.addressTitle}>
                <Ionicons name="location-outline" size={13} color={colors.textSecondary} />
                <Text style={[styles.addressLabel, { color: colors.textSecondary }]}>Adresse de livraison</Text>
              </View>
              <Text style={[styles.addressText, { color: colors.text }]}>
                {group.address.street}
              </Text>
              <Text style={[styles.addressText, { color: colors.textSecondary }]}>
                {group.address.zip} {group.address.city}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  )
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function MesCommandesScreen() {
  const colors = useColors()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { session } = useAuthStore()
  const [groups, setGroups] = useState<OrderGroup[]>([])
  const [loading, setLoading] = useState(false)

  const fetchOrders = useCallback(async () => {
    if (!session) return
    setLoading(true)
    const { data } = await supabase
      .from('orders')
      .select('*, soap:soaps(*)')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })
    setGroups(groupOrders((data as Order[]) ?? []))
    setLoading(false)
  }, [session])

  useFocusEffect(useCallback(() => { fetchOrders() }, [fetchOrders]))

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Mes commandes</Text>
        <View style={styles.backBtn} />
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} />
      ) : (
        <FlatList
          data={groups}
          keyExtractor={item => item.group_id}
          renderItem={({ item }) => <OrderCard group={item} />}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + 40 },
            groups.length === 0 && styles.listEmpty,
          ]}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.sm2 }} />}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <View style={[styles.emptyIcon, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name="bag-outline" size={36} color={colors.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucune commande</Text>
              <Text style={[styles.emptySub, { color: colors.textTertiary }]}>
                Vos commandes passées apparaîtront ici.
              </Text>
              <TouchableOpacity
                style={[styles.shopBtn, { backgroundColor: colors.primary }]}
                onPress={() => router.push('/(tabs)/index')}
                accessibilityRole="button"
                accessibilityLabel="Découvrir les savons"
              >
                <Text style={styles.shopBtnLabel}>Découvrir les savons</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 36 },
  headerTitle: { fontFamily: Fonts.heading, fontSize: 17, letterSpacing: -0.4 },
  loader: { marginTop: 48 },

  list: { padding: Spacing.md },
  listEmpty: { flex: 1, justifyContent: 'center' },

  // ── Card ──
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm2,
  },
  iconWrap: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  cardInfo: { flex: 1, gap: 2 },
  cardTitle: { fontFamily: Fonts.bodySemiBold, fontSize: 15 },
  cardDate: { fontFamily: Fonts.bodyRegular, fontSize: 12 },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  price: { fontFamily: Fonts.heading, fontSize: 15 },

  // ── Status ──
  statusRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm2,
  },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: 9999, paddingHorizontal: 10, paddingVertical: 4,
  },
  statusLabel: { fontFamily: Fonts.bodySemiBold, fontSize: 12 },
  qty: { fontFamily: Fonts.bodyRegular, fontSize: 12 },

  // ── Detail ──
  detail: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.sm2,
    gap: Spacing.sm2,
  },
  detailSection: { paddingHorizontal: Spacing.md },

  itemRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: Spacing.sm, gap: Spacing.sm2,
  },
  itemDivider: { height: StyleSheet.hairlineWidth },
  swatch: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  itemInfo: { flex: 1, gap: 2 },
  itemName: { fontFamily: Fonts.bodySemiBold, fontSize: 13 },
  itemMeta: { fontFamily: Fonts.bodyRegular, fontSize: 11 },
  itemPrice: { fontFamily: Fonts.bodyMedium, fontSize: 13 },

  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.md, paddingTop: Spacing.sm2, paddingBottom: Spacing.sm,
  },
  totalLabel: { fontFamily: Fonts.bodySemiBold, fontSize: 13 },
  totalAmount: { fontFamily: Fonts.heading, fontSize: 15 },

  addressSection: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.md, paddingTop: Spacing.sm2,
    paddingBottom: Spacing.md, gap: 3,
  },
  addressTitle: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 3 },
  addressLabel: { fontFamily: Fonts.bodySemiBold, fontSize: 12 },
  addressText: { fontFamily: Fonts.bodyRegular, fontSize: 13, lineHeight: 19 },

  // ── Empty ──
  emptyWrap: { alignItems: 'center', gap: Spacing.sm2, paddingVertical: Spacing.xxl },
  emptyIcon: {
    width: 80, height: 80, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm,
  },
  emptyTitle: { fontFamily: Fonts.heading, fontSize: 18 },
  emptySub: { ...Typography.bodySm, textAlign: 'center', maxWidth: 260 },
  shopBtn: {
    marginTop: Spacing.sm, borderRadius: 12,
    paddingHorizontal: Spacing.lg, paddingVertical: 12,
  },
  shopBtnLabel: { fontFamily: Fonts.heading, fontSize: 15, color: '#fff' },
})
