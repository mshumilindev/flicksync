import { enCommon } from '@/shared/i18n/resources/en/common'

type Primitive = string | number | boolean | null | undefined
type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends Primitive
    ? T[K]
    : T[K] extends Array<infer U>
      ? Array<DeepPartial<U>>
      : DeepPartial<T[K]>
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const deepMerge = <T extends Record<string, unknown>>(
  base: T,
  overrides: DeepPartial<T>,
): T => {
  const result: Record<string, unknown> = { ...base }

  Object.entries(overrides).forEach(([key, value]) => {
    if (value === undefined) {
      return
    }

    const baseValue = result[key]

    if (isPlainObject(baseValue) && isPlainObject(value)) {
      result[key] = deepMerge(
        baseValue as Record<string, unknown>,
        value as DeepPartial<Record<string, unknown>>,
      )
      return
    }

    result[key] = value
  })

  return result as T
}

export const createLocaleCommon = (overrides: DeepPartial<typeof enCommon>) =>
  deepMerge(enCommon, overrides)
