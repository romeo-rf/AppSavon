import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import type { Soap } from '@/types'

interface Props { soap: Soap }

export function SavonCard({ soap }: Props) {
  const router = useRouter()
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/savon/${soap.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`Savon ${soap.name} par ${soap.profiles?.username ?? 'anonyme'}`}
    >
      <View style={[styles.preview, { backgroundColor: soap.color ?? '#F5F0E8' }]} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{soap.name}</Text>
        <Text style={styles.author}>@{soap.profiles?.username ?? '...'}</Text>
        <View style={styles.tags}>
          <Text style={styles.tag}>{soap.format}</Text>
          <Text style={styles.tag}>{soap.body_zone}</Text>
        </View>
        <View style={styles.meta}>
          <Text style={styles.likes}>❤️ {soap.likes_count}</Text>
          <Text style={styles.forks}>🔁 {soap.fork_count}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, marginBottom: 12, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4 },
  preview: { width: 80, height: 90 },
  info: { flex: 1, padding: 12 },
  name: { fontWeight: 'bold', fontSize: 16 },
  author: { color: '#888', fontSize: 12, marginTop: 2 },
  tags: { flexDirection: 'row', gap: 6, marginTop: 6 },
  tag: { fontSize: 11, backgroundColor: '#F5ECD0', color: '#8B4513', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  meta: { flexDirection: 'row', gap: 12, marginTop: 6 },
  likes: { fontSize: 13 },
  forks: { fontSize: 13 },
})
