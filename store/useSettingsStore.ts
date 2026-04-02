import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import AsyncStorage from '@react-native-async-storage/async-storage'

export interface DefaultAddress {
  street: string
  zip: string
  city: string
}

export interface SavedAddress extends DefaultAddress {
  id: string
}

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'other'

export interface SavedCard {
  id: string
  holderName: string
  last4: string
  brand: CardBrand
  expiryMonth: string
  expiryYear: string
}

interface SettingsState {
  darkMode: boolean
  notifications: boolean
  // multi-address support
  addresses: SavedAddress[]
  defaultAddressId: string | null
  // cards
  cards: SavedCard[]

  setDarkMode: (v: boolean) => void
  setNotifications: (v: boolean) => void
  addAddress: (a: SavedAddress) => void
  removeAddress: (id: string) => void
  updateAddress: (a: SavedAddress) => void
  setDefaultAddressId: (id: string | null) => void
  addCard: (card: SavedCard) => void
  removeCard: (id: string) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      darkMode: false,
      notifications: false,
      addresses: [],
      defaultAddressId: null,
      cards: [],

      setDarkMode: (darkMode) => set({ darkMode }),
      setNotifications: (notifications) => set({ notifications }),

      addAddress: (a) => set(s => ({
        addresses: [...s.addresses, a],
        defaultAddressId: s.defaultAddressId ?? a.id,
      })),
      removeAddress: (id) => set(s => {
        const addresses = s.addresses.filter(a => a.id !== id)
        const defaultAddressId = s.defaultAddressId === id
          ? (addresses[0]?.id ?? null)
          : s.defaultAddressId
        return { addresses, defaultAddressId }
      }),
      updateAddress: (a) => set(s => ({
        addresses: s.addresses.map(x => x.id === a.id ? a : x),
      })),
      setDefaultAddressId: (defaultAddressId) => set({ defaultAddressId }),

      addCard: (card) => set(s => ({ cards: [...s.cards, card] })),
      removeCard: (id) => set(s => ({ cards: s.cards.filter(c => c.id !== id) })),
    }),
    {
      name: 'app-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
)

/** Selector — adresse par défaut */
export function selectDefaultAddress(s: SettingsState): SavedAddress | null {
  return s.addresses.find(a => a.id === s.defaultAddressId) ?? null
}
