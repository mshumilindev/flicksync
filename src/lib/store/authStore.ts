import { create } from 'zustand'
import { useLibraryStore } from '@/lib/store/libraryStore'
import { useProfileStore } from '@/lib/store/profileStore'
import { useActorsStore } from '@/lib/store/actorsStore'

type AppUser = {
  uid: string
  displayName: string | null
  email: string | null
  photoURL: string | null
}

type AuthState = {
  user: AppUser | null
  isAuthResolved: boolean
  setUser: (user: AppUser | null) => void
  setIsAuthResolved: (value: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthResolved: false,
  setUser: (user) => {
    if (!user) {
      useLibraryStore.getState().clearLibrary()
      useProfileStore.getState().clearProfile()
      useActorsStore.getState().clearFavourites()
    }

    set({ user })
  },
  setIsAuthResolved: (value) => set({ isAuthResolved: value }),
}))
