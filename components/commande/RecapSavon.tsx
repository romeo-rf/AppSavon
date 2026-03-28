import { View, Text, StyleSheet } from 'react-native'
import type { Soap } from '@/types'

interface Props { soap: Soap }

export function RecapSavon({ soap }: Props) {
  return (
    <View style={styles.container} accessibilityLabel={`Récapitulatif du savon ${soap.name}`}>
      <View style={[styles.preview, { backgroundColor: soap.color ?? '#F5F0E8' }]} />
      <View style={styles.info}>
        <Text style={styles.name}>{soap.name}</Text>
        <Text style={styles.meta}>{soap.format} · {soap.body_zone}</Text>
        <Text style={styles.ingredients}>{soap.ingredients.length} ingrédient{soap.ingredients.length > 1 ? 's' : ''}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  preview: {
    width: 60,
    height: 70,
    borderRadius: 8,
    marginRight: 16,
  },
  info: { flex: 1, justifyContent: 'center' },
  name: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 18,
    color: '#1a1c1b',
    lineHeight: 24,
  },
  meta: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: '#54433a',
    marginTop: 4,
  },
  ingredients: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: '#877369',
    marginTop: 2,
  },
})
