import { create } from 'zustand'

import type { FavouriteActorRecord } from '@/features/actors/types'

type ActorsStoreState = {
  uid: string | null
  favourites: FavouriteActorRecord[]
  setFavourites: (uid: string, favourites: FavouriteActorRecord[]) => void
  clearFavourites: (uid?: string | null) => void
}

export const useActorsStore = create<ActorsStoreState>((set) => ({
  uid: null,
  favourites: [],
  setFavourites: (uid, favourites) =>
    set({
      uid,
      favourites,
    }),
  clearFavourites: (uid) =>
    set((state) => {
      if (uid && state.uid !== uid) {
        return state
      }

      return {
        uid: null,
        favourites: [],
      }
    }),
}))
