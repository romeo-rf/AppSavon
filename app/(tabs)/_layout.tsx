import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#8B4513', headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil', tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} accessibilityLabel="Accueil" /> }} />
      <Tabs.Screen name="creer" options={{ title: 'Créer', tabBarIcon: ({ color, size }) => <Ionicons name="flask" size={size} color={color} accessibilityLabel="Créer un savon" /> }} />
      <Tabs.Screen name="commander" options={{ title: 'Commander', tabBarIcon: ({ color, size }) => <Ionicons name="cart" size={size} color={color} accessibilityLabel="Commander" /> }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} accessibilityLabel="Mon profil" /> }} />
    </Tabs>
  )
}
