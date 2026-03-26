import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { CartItem, Soap, SoapSize } from '@/types'

const PRICES: Record<SoapSize, Record<'solide' | 'liquide', number>> = {
  S: { solide: 8, liquide: 9 },
  M: { solide: 12, liquide: 14 },
  L: { solide: 16, liquide: 20 },
}

export function getPrice(soap: Soap, size: SoapSize): number {
  return PRICES[size][soap.format] ?? PRICES[size]['solide']
}

interface CartState {
  items: CartItem[]
  loading: boolean
  fetchCart: (userId: string) => Promise<void>
  addItem: (userId: string, soap: Soap) => Promise<void>
  updateItem: (id: string, patch: Partial<Pick<CartItem, 'size' | 'quantity' | 'is_gift' | 'gift_message'>>) => Promise<void>
  removeItem: (id: string) => Promise<void>
  clearCart: (userId: string) => Promise<void>
  total: () => number
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  loading: false,

  fetchCart: async (userId) => {
    set({ loading: true })
    const { data } = await supabase
      .from('cart_items')
      .select('*, soap:soaps(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
    set({ items: (data as CartItem[]) ?? [], loading: false })
  },

  addItem: async (userId, soap) => {
    const { data } = await supabase
      .from('cart_items')
      .insert({ user_id: userId, soap_id: soap.id, size: 'M', quantity: 1 })
      .select('*, soap:soaps(*)')
      .single()
    if (data) set(state => ({ items: [...state.items, data as CartItem] }))
  },

  updateItem: async (id, patch) => {
    set(state => ({
      items: state.items.map(item => item.id === id ? { ...item, ...patch } : item)
    }))
    await supabase.from('cart_items').update(patch).eq('id', id)
  },

  removeItem: async (id) => {
    set(state => ({ items: state.items.filter(item => item.id !== id) }))
    await supabase.from('cart_items').delete().eq('id', id)
  },

  clearCart: async (userId) => {
    set({ items: [] })
    await supabase.from('cart_items').delete().eq('user_id', userId)
  },

  total: () => {
    const { items } = get()
    return items.reduce((sum, item) => {
      if (!item.soap) return sum
      return sum + getPrice(item.soap, item.size) * item.quantity
    }, 0)
  },
}))
