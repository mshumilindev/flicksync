import type { TFunction } from 'i18next'

type DurationUnit = 'year' | 'month' | 'week' | 'day' | 'hour' | 'minute'

const toDurationLabel = (
  unit: DurationUnit,
  count: number,
  t: TFunction,
) => t(`duration.short.${unit}`, { count })

export const formatCompactDuration = (
  totalMinutes: number,
  t: TFunction,
  maxParts = 3,
) => {
  if (totalMinutes <= 0) {
    return toDurationLabel('minute', 0, t)
  }

  let remaining = totalMinutes
  const minutePerHour = 60
  const minutePerDay = minutePerHour * 24
  const minutePerWeek = minutePerDay * 7
  const minutePerMonth = minutePerDay * 30
  const minutePerYear = minutePerDay * 365

  const years = Math.floor(remaining / minutePerYear)
  remaining -= years * minutePerYear

  const months = Math.floor(remaining / minutePerMonth)
  remaining -= months * minutePerMonth

  const weeks = years === 0 && months === 0 ? Math.floor(remaining / minutePerWeek) : 0
  remaining -= weeks * minutePerWeek

  const days = Math.floor(remaining / minutePerDay)
  remaining -= days * minutePerDay

  const hours = Math.floor(remaining / minutePerHour)
  remaining -= hours * minutePerHour

  const minutes = remaining

  const parts: Array<{ unit: DurationUnit; count: number }> = years > 0
    ? [
        { unit: 'year', count: years },
        { unit: 'month', count: months },
        { unit: 'day', count: days },
      ]
    : months > 0
      ? [
          { unit: 'month', count: months },
          { unit: 'day', count: days },
          { unit: 'hour', count: hours },
        ]
      : weeks > 0
        ? [
            { unit: 'week', count: weeks },
            { unit: 'day', count: days },
            { unit: 'hour', count: hours },
          ]
        : days > 0
          ? [
              { unit: 'day', count: days },
              { unit: 'hour', count: hours },
              { unit: 'minute', count: minutes },
            ]
          : hours > 0
            ? [
                { unit: 'hour', count: hours },
                { unit: 'minute', count: minutes },
              ]
            : [{ unit: 'minute', count: minutes }]

  return parts
    .filter((part) => part.count > 0)
    .slice(0, maxParts)
    .map((part) => toDurationLabel(part.unit, part.count, t))
    .join(' ')
}

export const formatRuntimeDuration = (
  totalMinutes: number | null | undefined,
  t: TFunction,
) => {
  if (!totalMinutes) {
    return null
  }

  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours === 0) {
    return toDurationLabel('minute', minutes, t)
  }

  if (minutes === 0) {
    return toDurationLabel('hour', hours, t)
  }

  return [
    toDurationLabel('hour', hours, t),
    toDurationLabel('minute', minutes, t),
  ].join(' ')
}
