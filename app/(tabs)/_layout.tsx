import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Platform } from 'react-native'
import { useColors } from '@/constants/colors'
import { Typography } from '@/constants/typography'

export default function TabLayout() {
  const colors = useColors()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarLabelStyle: {
          ...Typography.tabLabel,
          marginBottom: 4,
        },
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          paddingTop: 8,
          height: Platform.OS === 'ios' ? 84 : 64,
          elevation: 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 24,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
        },
        tabBarItemStyle: {
          paddingTop: 4,
          borderRadius: 16,
        },
        tabBarActiveBackgroundColor: `${colors.primary}14`,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} accessibilityLabel="Accueil" />,
        }}
      />
      <Tabs.Screen
        name="creer"
        options={{
          title: 'Créer',
          tabBarIcon: ({ color, size }) => <Ionicons name="flask" size={size} color={color} accessibilityLabel="Créer un savon" />,
        }}
      />
      <Tabs.Screen
        name="commander"
        options={{
          title: 'Commander',
          tabBarIcon: ({ color, size }) => <Ionicons name="cart" size={size} color={color} accessibilityLabel="Commander" />,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} accessibilityLabel="Mon profil" />,
        }}
      />
    </Tabs>
  )
}
