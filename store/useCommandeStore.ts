import { create } from 'zustand'
import type { Soap, SoapSize } from '@/types'

interface CommandeState {
  soap: Soap | null
  size: SoapSize
  quantity: number
  giftMessage: string
  isGift: boolean
  setSoap: (soap: Soap) => void
  setSize: (size: SoapSize) => void
  setQuantity: (qty: number) => void
  setGiftMessage: (msg: string) => void
  setIsGift: (val: boolean) => void
  total: () => number
  reset: () => void
}

const PRICES: Record<SoapSize, number> = { S: 8, M: 12, L: 16 }

export const useCommandeStore = create<CommandeState>((set, get) => ({
  soap: null,
  size: 'M',
  quantity: 1,
  giftMessage: '',
  isGift: false,
  setSoap: (soap) => set({ soap }),
  setSize: (size) => set({ size }),
  setQuantity: (quantity) => set({ quantity }),
  setGiftMessage: (giftMessage) => set({ giftMessage }),
  setIsGift: (isGift) => set({ isGift }),
  total: () => PRICES[get().size] * get().quantity,
  reset: () => set({ soap: null, size: 'M', quantity: 1, giftMessage: '', isGift: false }),
}))
