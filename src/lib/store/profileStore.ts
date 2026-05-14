import { create } from 'zustand'

import type { UserProfile } from '@/features/social/types'

type ProfileStoreState = {
  uid: string | null
  profile: UserProfile | null
  setProfile: (uid: string, profile: UserProfile | null) => void
  clearProfile: (uid?: string | null) => void
}

export const useProfileStore = create<ProfileStoreState>((set) => ({
  uid: null,
  profile: null,
  setProfile: (uid, profile) =>
    set({
      uid,
      profile,
    }),
  clearProfile: (uid) =>
    set((state) => {
      if (uid && state.uid !== uid) {
        return state
      }

      return {
        uid: null,
        profile: null,
      }
    }),
}))
