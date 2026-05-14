import { create } from 'zustand'

import type { UserMediaRecord } from '@/features/library/types'

type LibraryStoreState = {
  uid: string | null
  records: UserMediaRecord[]
  setLibrary: (uid: string, records: UserMediaRecord[]) => void
  upsertRecord: (uid: string, record: UserMediaRecord) => void
  restoreLibrary: (uid: string, records: UserMediaRecord[]) => void
  clearLibrary: (uid?: string | null) => void
}

export const useLibraryStore = create<LibraryStoreState>((set) => ({
  uid: null,
  records: [],
  setLibrary: (uid, records) =>
    set({
      uid,
      records,
    }),
  upsertRecord: (uid, record) =>
    set((state) => {
      const currentRecords = state.uid === uid ? state.records : []
      const nextRecords = currentRecords.some((item) => item.id === record.id)
        ? currentRecords.map((item) => (item.id === record.id ? record : item))
        : [...currentRecords, record]

      return {
        uid,
        records: nextRecords,
      }
    }),
  restoreLibrary: (uid, records) =>
    set({
      uid,
      records,
    }),
  clearLibrary: (uid) =>
    set((state) => {
      if (uid && state.uid !== uid) {
        return state
      }

      return {
        uid: null,
        records: [],
      }
    }),
}))

