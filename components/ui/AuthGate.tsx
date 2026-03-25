import { useRouter } from 'expo-router'
import { useAuthStore } from '@/store/useAuthStore'

interface AuthGateProps {
  action: string
  onAuthenticated: () => void
  children: (onPress: () => void) => React.ReactNode
}

export function AuthGate({ action, onAuthenticated, children }: AuthGateProps) {
  const { session } = useAuthStore()
  const router = useRouter()

  const handlePress = () => {
    if (!session) {
      router.push({ pathname: '/auth/login', params: { redirect: action } })
      return
    }
    onAuthenticated()
  }

  return <>{children(handlePress)}</>
}
