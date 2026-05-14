import { create } from 'zustand'

export type AppToastTone = 'success' | 'error'
export type AppToastIcon =
  | 'success'
  | 'error'
  | 'follow'
  | 'wishlist'
  | 'watched'
  | 'played'
  | 'abandoned'
  | 'rewatch'
  | 'actor'

export type AppToast = {
  id: string
  title?: string
  message: string
  tone: AppToastTone
  icon?: AppToastIcon
}

type ToastStoreState = {
  items: AppToast[]
  push: (toast: Omit<AppToast, 'id'>) => string
  remove: (id: string) => void
}

const makeToastId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`

export const useToastStore = create<ToastStoreState>((set) => ({
  items: [],
  push: (toast) => {
    const id = makeToastId()

    set((state) => ({
      items: [...state.items, { ...toast, id }].slice(-5),
    }))

    return id
  },
  remove: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    })),
}))
