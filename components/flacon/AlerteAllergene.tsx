import { View, Text, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'

interface Props { allergenes: string[] }

export function AlerteAllergene({ allergenes }: Props) {
  const colors = useColors()
  if (allergenes.length === 0) return null

  return (
    <View style={[styles.banner, { backgroundColor: colors.danger + '15', borderColor: colors.danger + '30' }]} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <View style={styles.iconContainer}>
        <Ionicons name="warning" size={20} color={colors.danger} accessibilityElementsHidden />
      </View>
      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: colors.danger }]}>Allergène(s) détecté(s) !</Text>
        <Text style={[styles.text, { color: colors.danger }]}>
          Attention, vous êtes allergique à : {allergenes.join(' • ')}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: { 
    flexDirection: 'row', 
    padding: 14, 
    borderRadius: 16, 
    borderWidth: 1,
    alignItems: 'flex-start', 
    marginVertical: 12,
    width: '100%',
  },
  iconContainer: {
    marginRight: 10,
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontFamily: Fonts.heading,
    fontSize: 15,
    marginBottom: 4,
  },
  text: { 
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
  },
})
