import { create } from 'zustand'

type LibraryActionType =
  | 'favourite'
  | 'wishlist'
  | 'consumed'
  | 'replay'
  | 'decrementConsumed'
  | 'abandoned'

type LibraryActionStoreState = {
  pending: Record<string, true>
  setPending: (targetKey: string, action: LibraryActionType, value: boolean) => void
  isPending: (targetKey: string, action: LibraryActionType) => boolean
}

const makePendingKey = (targetKey: string, action: LibraryActionType) => `${targetKey}:${action}`

export const useLibraryActionStore = create<LibraryActionStoreState>((set, get) => ({
  pending: {},
  setPending: (targetKey, action, value) =>
    set((state) => {
      const key = makePendingKey(targetKey, action)

      if (value) {
        return {
          pending: {
            ...state.pending,
            [key]: true,
          },
        }
      }

      const nextPending = { ...state.pending }
      delete nextPending[key]

      return {
        pending: nextPending,
      }
    }),
  isPending: (targetKey, action) => Boolean(get().pending[makePendingKey(targetKey, action)]),
}))
