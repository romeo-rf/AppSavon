import { View, Text, TouchableOpacity, Switch, TextInput, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useCartStore, getPrice } from '@/store/useCartStore'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { CartItem as CartItemType, SoapSize } from '@/types'

interface Props { item: CartItemType }

const SIZES: SoapSize[] = ['S', 'M', 'L']

export function CartItem({ item }: Props) {
  const colors = useColors()
  const { updateItem, removeItem } = useCartStore()
  const soap = item.soap
  if (!soap) return null

  const price = getPrice(soap, item.size) * item.quantity

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: 'rgba(218,194,182,0.3)' }]}>
      {/* TOP SECTION */}
      <View style={styles.topSection}>
        {/* Left: soap color swatch */}
        <View style={[styles.swatchContainer, { backgroundColor: colors.filterPillInactive }]}>
          <View style={[styles.colorSwatch, { backgroundColor: soap.color ?? '#dac2b6' }]} />
        </View>

        {/* Right: name + tags + price */}
        <View style={styles.topRight}>
          {/* Name row with trash */}
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={1} ellipsizeMode="tail">
              {soap.name}
            </Text>
            <TouchableOpacity
              onPress={() => removeItem(item.id)}
              accessibilityRole="button"
              accessibilityLabel="Supprimer du panier"
              style={styles.trashBtn}
            >
              <Ionicons name="trash-outline" size={15} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>

          {/* Tags row */}
          <View style={styles.tagsRow}>
            <View style={[styles.chip, { backgroundColor: colors.filterPillInactive }]}>
              <Text style={[styles.chipText, { color: colors.textSecondary }]}>{soap.format}</Text>
            </View>
            {soap.body_zone ? (
              <View style={[styles.chip, { backgroundColor: colors.filterPillInactive }]}>
                <Text style={[styles.chipText, { color: colors.textSecondary }]}>{soap.body_zone}</Text>
              </View>
            ) : null}
          </View>

          {/* Price */}
          <Text style={[styles.price, { color: colors.primary }]}>{price},00 €</Text>
        </View>
      </View>

      {/* MIDDLE SECTION: 2-column grid */}
      <View style={styles.middleSection}>
        {/* FORMAT column */}
        <View style={styles.middleCol}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>FORMAT</Text>
          <View style={[styles.sizeSelector, { backgroundColor: colors.filterPillInactive }]}>
            {SIZES.map(s => (
              <TouchableOpacity
                key={s}
                style={[styles.sizeBtn, item.size === s && [styles.sizeBtnActive, { backgroundColor: colors.surface }]]}
                onPress={() => updateItem(item.id, { size: s })}
                accessibilityRole="button"
                accessibilityLabel={`Taille ${s}`}
                accessibilityState={{ selected: item.size === s }}
              >
                <Text style={[styles.sizeBtnText, { color: colors.textSecondary }, item.size === s && { color: colors.primary }]}>
                  {s}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* QUANTITÉ column */}
        <View style={styles.middleCol}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>QUANTITÉ</Text>
          <View style={[styles.qtyCounter, { backgroundColor: colors.filterPillInactive }]}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => updateItem(item.id, { quantity: Math.max(1, item.quantity - 1) })}
              accessibilityRole="button"
              accessibilityLabel="Diminuer la quantité"
            >
              <Text style={[styles.qtyBtnText, { color: colors.text }]}>−</Text>
            </TouchableOpacity>
            <Text style={[styles.qtyValue, { color: colors.text }]}>{item.quantity}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => updateItem(item.id, { quantity: Math.min(4, item.quantity + 1) })}
              accessibilityRole="button"
              accessibilityLabel="Augmenter la quantité"
            >
              <Text style={[styles.qtyBtnText, { color: colors.text }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* BOTTOM SECTION */}
      <View style={[styles.bottomSection, { borderTopColor: 'rgba(218,194,182,0.2)' }]}>
        {/* Gift row */}
        <View style={styles.giftRow}>
          <View style={styles.giftLeft}>
            <Ionicons name="gift-outline" size={15} color={colors.text} />
            <Text style={[styles.giftLabel, { color: colors.text }]}>Offrir ce savon</Text>
          </View>
          <Switch
            value={item.is_gift}
            onValueChange={val => updateItem(item.id, { is_gift: val })}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.surface}
            accessibilityLabel="Cocher si c'est un cadeau"
          />
        </View>

        {/* Gift message input */}
        {item.is_gift && (
          <TextInput
            style={[styles.giftInput, { backgroundColor: colors.filterPillInactive, color: colors.text }]}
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
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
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
    fontFamily: Fonts.heading,
    fontSize: 18,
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
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
  },
  chipText: {
    fontFamily: Fonts.heading,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: -0.225,
  },
  price: {
    fontFamily: Fonts.heading,
    fontSize: 20,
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
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sizeSelector: {
    flexDirection: 'row',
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  sizeBtnText: {
    fontFamily: Fonts.heading,
    fontSize: 11,
  },
  qtyCounter: {
    flexDirection: 'row',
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
    fontFamily: Fonts.heading,
    fontSize: 18,
    lineHeight: 22,
  },
  qtyValue: {
    fontFamily: Fonts.heading,
    fontSize: 14,
    minWidth: 20,
    textAlign: 'center',
  },

  // BOTTOM SECTION
  bottomSection: {
    borderTopWidth: 1,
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
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
  },
  giftInput: {
    borderRadius: 12,
    padding: 12,
    fontFamily: Fonts.bodyRegular,
    fontSize: 12,
    minHeight: 60,
    textAlignVertical: 'top',
  },
})
