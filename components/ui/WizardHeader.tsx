import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'

interface Props {
  onBack?: () => void
  showBack?: boolean
  onCancel?: () => void
  showCancel?: boolean
}

export function WizardHeader({ onBack, showBack = true, onCancel, showCancel = false }: Props) {
  const colors = useColors()
  const insets = useSafeAreaInsets()

  return (
    <View style={{ backgroundColor: colors.background }} accessibilityRole="header">
      <View style={{ height: insets.top }} />
      <View style={styles.inner}>
        {showBack && onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="arrow-back" size={20} color={colors.primary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backBtn} />
        )}
        <Text style={[Typography.appHeader, { color: colors.primary }]}>Atelier</Text>
        {showCancel && onCancel ? (
          <TouchableOpacity
            onPress={onCancel}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Annuler"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close" size={20} color={colors.primary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backBtn} />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  inner: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
  },
  backBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
