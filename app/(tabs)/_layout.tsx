import { Tabs } from 'expo-router'
import { TouchableOpacity, View, Text, Platform, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useColors } from '@/constants/colors'
import { Fonts } from '@/constants/typography'
import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs'

function CreerButton({ onPress, accessibilityState }: BottomTabBarButtonProps) {
  const colors = useColors()
  const focused = accessibilityState?.selected

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={styles.creerWrapper}
      accessibilityRole="button"
      accessibilityLabel="Créer un savon"
    >
      <View
        style={[
          styles.creerCircle,
          {
            backgroundColor: focused ? colors.primary : colors.primary,
            shadowColor: colors.primary,
          },
        ]}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </View>
      <Text style={[styles.creerLabel, { color: focused ? colors.primary : colors.textTertiary }]}>
        Créer
      </Text>
    </TouchableOpacity>
  )
}

export default function TabLayout() {
  const colors = useColors()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.label,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          height: Platform.OS === 'ios' ? 88 : 68,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          paddingTop: 8,
          overflow: 'visible',
          // Shadow
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -6 },
          shadowOpacity: 0.08,
          shadowRadius: 20,
          elevation: 12,
          // Rounded top
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
        },
        tabBarItemStyle: {
          paddingTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={22}
              color={color}
              accessibilityLabel="Accueil"
            />
          ),
        }}
      />

      <Tabs.Screen
        name="creer"
        options={{
          title: 'Créer',
          tabBarButton: (props) => <CreerButton {...props} />,
          tabBarStyle: { display: 'none' },
        }}
      />

      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={22}
              color={color}
              accessibilityLabel="Mon profil"
            />
          ),
        }}
      />

      {/* Routes accessibles mais cachées de la tab bar */}
      <Tabs.Screen name="commander" options={{ href: null, tabBarStyle: { display: 'none' } }} />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  label: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    marginBottom: 2,
  },
  creerWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: Platform.OS === 'ios' ? 2 : 4,
    marginTop: -20,
  },
  creerCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 4,
  },
  creerLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
  },
})
