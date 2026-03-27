import { View, Text, TouchableOpacity, Switch, TextInput, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { useCartStore, getPrice } from '@/store/useCartStore'
import type { CartItem as CartItemType, SoapSize } from '@/types'

interface Props { item: CartItemType }

const SIZES: SoapSize[] = ['S', 'M', 'L']

export function CartItem({ item }: Props) {
  const colors = useColors()
  const { updateItem, removeItem } = useCartStore()
  const soap = item.soap
  if (!soap) return null

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.colorDot, { backgroundColor: soap.color ?? '#F5F0E8' }]} />
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.text }]}>{soap.name}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {soap.format} · {soap.body_zone}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => removeItem(item.id)}
          accessibilityRole="button"
          accessibilityLabel="Supprimer du panier"
        >
          <Text style={styles.trash}>🗑</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.price, { color: colors.primary }]}>
        {getPrice(soap, item.size) * item.quantity},00€
      </Text>

      <Text style={[styles.label, { color: colors.textSecondary }]}>FORMAT</Text>
      <View style={styles.sizeRow}>
        {SIZES.map(s => (
          <TouchableOpacity
            key={s}
            style={[
              styles.sizeBtn,
              {
                backgroundColor: item.size === s ? colors.primary : colors.background,
                borderColor: item.size === s ? colors.primary : colors.border,
              },
            ]}
            onPress={() => updateItem(item.id, { size: s })}
            accessibilityRole="button"
            accessibilityLabel={`Taille ${s}`}
            accessibilityState={{ selected: item.size === s }}
          >
            <Text style={[styles.sizeBtnText, { color: item.size === s ? '#fff' : colors.text }]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { color: colors.textSecondary }]}>QUANTITÉ</Text>
      <View style={styles.qtyRow}>
        <TouchableOpacity
          style={[styles.qtyBtn, { borderColor: colors.border }]}
          onPress={() => updateItem(item.id, { quantity: Math.max(1, item.quantity - 1) })}
          accessibilityRole="button"
          accessibilityLabel="Diminuer la quantité"
        >
          <Text style={[styles.qtyBtnText, { color: colors.primary }]}>−</Text>
        </TouchableOpacity>
        <Text style={[styles.qtyValue, { color: colors.text }]}>{item.quantity}</Text>
        <TouchableOpacity
          style={[styles.qtyBtn, { borderColor: colors.border }]}
          onPress={() => updateItem(item.id, { quantity: Math.min(4, item.quantity + 1) })}
          accessibilityRole="button"
          accessibilityLabel="Augmenter la quantité"
        >
          <Text style={[styles.qtyBtnText, { color: colors.primary }]}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.giftRow}>
        <Text style={[styles.giftLabel, { color: colors.text }]}>🎁 Offrir ce savon</Text>
        <Switch
          value={item.is_gift}
          onValueChange={val => updateItem(item.id, { is_gift: val })}
          trackColor={{ true: colors.primary }}
          accessibilityLabel="Cocher si c'est un cadeau"
        />
      </View>
      {item.is_gift && (
        <TextInput
          style={[styles.giftInput, { borderColor: colors.border, backgroundColor: colors.background, color: colors.text }]}
          placeholder="Message pour ce savon..."
          placeholderTextColor={colors.textTertiary}
          value={item.gift_message ?? ''}
          onChangeText={val => updateItem(item.id, { gift_message: val })}
          multiline
          maxLength={140}
          accessibilityLabel="Message cadeau"
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  colorDot: { width: 48, height: 48, borderRadius: 24 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 12, marginTop: 2 },
  trash: { fontSize: 20, padding: 4 },
  price: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginBottom: 8 },
  sizeRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  sizeBtn: { flex: 1, padding: 10, borderRadius: 8, borderWidth: 1.5, alignItems: 'center' },
  sizeBtnText: { fontWeight: '700', fontSize: 15 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 16 },
  qtyBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { fontSize: 22, fontWeight: 'bold' },
  qtyValue: { fontSize: 20, fontWeight: 'bold', minWidth: 28, textAlign: 'center' },
  giftRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  giftLabel: { fontSize: 15 },
  giftInput: { borderWidth: 1, borderRadius: 10, padding: 10, minHeight: 64, textAlignVertical: 'top', fontSize: 14 },
})
