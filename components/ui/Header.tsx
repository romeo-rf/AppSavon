import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'
import { Spacing } from '@/constants/spacing'
import type { ReactNode } from 'react'

interface HeaderProps {
  title?: string
  showBack?: boolean
  onBack?: () => void
  rightAction?: ReactNode
  transparent?: boolean
}

export function Header({ title, showBack, onBack, rightAction, transparent = false }: HeaderProps) {
  const colors = useColors()
  const insets = useSafeAreaInsets()

  return (
    <View style={{ backgroundColor: transparent ? 'transparent' : colors.background }}>
      <View style={{ height: insets.top }} />
      <View style={styles.container}>
        <View style={styles.side}>
          {showBack && onBack ? (
            <TouchableOpacity
              onPress={onBack}
              style={styles.iconBtn}
              accessibilityRole="button"
              accessibilityLabel="Retour"
              hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
            >
              <Ionicons
                name="arrow-back"
                size={22}
                color={transparent ? colors.buttonPrimaryText : colors.text}
              />
            </TouchableOpacity>
          ) : (
            <View style={styles.iconBtn} />
          )}
        </View>

        {title ? (
          <Text
            style={[Typography.appHeader, { color: transparent ? colors.buttonPrimaryText : colors.text }]}
            accessibilityRole="header"
            numberOfLines={1}
          >
            {title}
          </Text>
        ) : (
          <View />
        )}

        <View style={[styles.side, styles.sideRight]}>
          {rightAction ?? <View style={styles.iconBtn} />}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
  },
  side: {
    width: 44,
  },
  sideRight: {
    alignItems: 'flex-end',
  },
  iconBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
