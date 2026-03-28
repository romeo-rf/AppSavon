import { View, Text, TouchableOpacity, Switch, TextInput, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useCartStore, getPrice } from '@/store/useCartStore'
import type { CartItem as CartItemType, SoapSize } from '@/types'

interface Props { item: CartItemType }

const SIZES: SoapSize[] = ['S', 'M', 'L']

export function CartItem({ item }: Props) {
  const { updateItem, removeItem } = useCartStore()
  const soap = item.soap
  if (!soap) return null

  const price = getPrice(soap, item.size) * item.quantity

  return (
    <View style={styles.card}>
      {/* TOP SECTION */}
      <View style={styles.topSection}>
        {/* Left: soap color swatch */}
        <View style={styles.swatchContainer}>
          <View style={[styles.colorSwatch, { backgroundColor: soap.color ?? '#dac2b6' }]} />
        </View>

        {/* Right: name + tags + price */}
        <View style={styles.topRight}>
          {/* Name row with trash */}
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
              {soap.name}
            </Text>
            <TouchableOpacity
              onPress={() => removeItem(item.id)}
              accessibilityRole="button"
              accessibilityLabel="Supprimer du panier"
              style={styles.trashBtn}
            >
              <Ionicons name="trash-outline" size={15} color="#877369" />
            </TouchableOpacity>
          </View>

          {/* Tags row */}
          <View style={styles.tagsRow}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{soap.format}</Text>
            </View>
            {soap.body_zone ? (
              <View style={styles.chip}>
                <Text style={styles.chipText}>{soap.body_zone}</Text>
              </View>
            ) : null}
          </View>

          {/* Price */}
          <Text style={styles.price}>{price},00 €</Text>
        </View>
      </View>

      {/* MIDDLE SECTION: 2-column grid */}
      <View style={styles.middleSection}>
        {/* FORMAT column */}
        <View style={styles.middleCol}>
          <Text style={styles.fieldLabel}>FORMAT</Text>
          <View style={styles.sizeSelector}>
            {SIZES.map(s => (
              <TouchableOpacity
                key={s}
                style={[styles.sizeBtn, item.size === s && styles.sizeBtnActive]}
                onPress={() => updateItem(item.id, { size: s })}
                accessibilityRole="button"
                accessibilityLabel={`Taille ${s}`}
                accessibilityState={{ selected: item.size === s }}
              >
                <Text style={[styles.sizeBtnText, item.size === s && styles.sizeBtnTextActive]}>
                  {s}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* QUANTITÉ column */}
        <View style={styles.middleCol}>
          <Text style={styles.fieldLabel}>QUANTITÉ</Text>
          <View style={styles.qtyCounter}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => updateItem(item.id, { quantity: Math.max(1, item.quantity - 1) })}
              accessibilityRole="button"
              accessibilityLabel="Diminuer la quantité"
            >
              <Text style={styles.qtyBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{item.quantity}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => updateItem(item.id, { quantity: Math.min(4, item.quantity + 1) })}
              accessibilityRole="button"
              accessibilityLabel="Augmenter la quantité"
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* BOTTOM SECTION */}
      <View style={styles.bottomSection}>
        {/* Gift row */}
        <View style={styles.giftRow}>
          <View style={styles.giftLeft}>
            <Ionicons name="gift-outline" size={15} color="#1a1c1b" />
            <Text style={styles.giftLabel}>Offrir ce savon</Text>
          </View>
          <Switch
            value={item.is_gift}
            onValueChange={val => updateItem(item.id, { is_gift: val })}
            trackColor={{ false: '#e8e8e6', true: '#6c2f00' }}
            thumbColor="#ffffff"
            accessibilityLabel="Cocher si c'est un cadeau"
          />
        </View>

        {/* Gift message input */}
        {item.is_gift && (
          <TextInput
            style={styles.giftInput}
            placeholder="Message pour ce savon..."
            placeholderTextColor="#877369"
            value={item.gift_message ?? ''}
            onChangeText={val => updateItem(item.id, { gift_message: val })}
            multiline
            maxLength={140}
            accessibilityLabel="Message cadeau"
          />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(218,194,182,0.3)',
    paddingVertical: 13,
    paddingHorizontal: 21,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 12,
  },

  // TOP SECTION
  topSection: {
    flexDirection: 'row',
    gap: 16,
  },
  swatchContainer: {
    width: 96,
    height: 96,
    backgroundColor: '#f4f4f2',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  colorSwatch: {
    width: 64,
    height: 64,
    borderRadius: 12,
  },
  topRight: {
    flex: 1,
    justifyContent: 'center',
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  name: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 18,
    color: '#1a1c1b',
    lineHeight: 22,
  },
  trashBtn: {
    padding: 2,
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    backgroundColor: '#eeeeec',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
  },
  chipText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 9,
    color: '#54433a',
    textTransform: 'uppercase',
    letterSpacing: -0.225,
  },
  price: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 20,
    color: '#6c2f00',
  },

  // MIDDLE SECTION
  middleSection: {
    flexDirection: 'row',
    gap: 16,
  },
  middleCol: {
    flex: 1,
    gap: 6,
  },
  fieldLabel: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 10,
    color: '#54433a',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sizeSelector: {
    flexDirection: 'row',
    backgroundColor: '#f4f4f2',
    borderRadius: 12,
    padding: 4,
    gap: 2,
  },
  sizeBtn: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: 8,
  },
  sizeBtnActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  sizeBtnText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 11,
    color: '#54433a',
  },
  sizeBtnTextActive: {
    color: '#6c2f00',
  },
  qtyCounter: {
    flexDirection: 'row',
    backgroundColor: '#f4f4f2',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qtyBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 18,
    color: '#1a1c1b',
    lineHeight: 22,
  },
  qtyValue: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 14,
    color: '#1a1c1b',
    minWidth: 20,
    textAlign: 'center',
  },

  // BOTTOM SECTION
  bottomSection: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(218,194,182,0.2)',
    paddingTop: 17,
    gap: 12,
  },
  giftRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  giftLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  giftLabel: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 12,
    color: '#1a1c1b',
  },
  giftInput: {
    backgroundColor: '#f4f4f2',
    borderRadius: 12,
    padding: 12,
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: '#1a1c1b',
    minHeight: 60,
    textAlignVertical: 'top',
  },
})
