"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Photo, CartItem } from "./types"

interface CartStore {
  items: CartItem[]
  addItem: (photo: Photo) => void
  removeItem: (photoId: string) => void
  clearCart: () => void
  getTotalItems: () => number
  getTotalPrice: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (photo) => {
        const items = get().items
        const existingItem = items.find((item) => item.photo.id === photo.id)

        if (existingItem) {
          // Photo already in cart, don't add again
          return
        }

        set({ items: [...items, { photo, quantity: 1 }] })
      },

      removeItem: (photoId) => {
        set({ items: get().items.filter((item) => item.photo.id !== photoId) })
      },

      clearCart: () => {
        set({ items: [] })
      },

      getTotalItems: () => {
        return get().items.length
      },

      getTotalPrice: () => {
        return get().items.reduce((total, item) => total + item.photo.price, 0)
      },
    }),
    {
      name: "photo-cart-storage",
    },
  ),
)
