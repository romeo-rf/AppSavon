import { View, StyleSheet } from 'react-native'
import { useColors } from '@/constants/colors'
import { Spacing } from '@/constants/spacing'

interface DividerProps {
  marginVertical?: number
}

export function Divider({ marginVertical = Spacing.md }: DividerProps) {
  const colors = useColors()
  return <View style={[styles.line, { backgroundColor: colors.border, marginVertical }]} />
}

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
  },
})
