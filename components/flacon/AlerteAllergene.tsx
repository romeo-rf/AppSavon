import { View, Text, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

interface Props { allergenes: string[] }

export function AlerteAllergene({ allergenes }: Props) {
  if (allergenes.length === 0) return null
  return (
    <View style={styles.banner} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <Ionicons name="warning" size={18} color="#fff" accessibilityElementsHidden />
      <Text style={styles.text}>
        Allergène(s) détecté(s) : {allergenes.join(', ')}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', backgroundColor: '#C0392B', padding: 12, borderRadius: 8, alignItems: 'center', gap: 8, marginBottom: 8 },
  text: { color: '#fff', flex: 1, fontWeight: '600', fontSize: 13 },
})
