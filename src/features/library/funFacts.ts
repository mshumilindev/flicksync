import type { LibrarySummary } from '@/features/library/types'

const EARTH_CIRCUMFERENCE_KM = 40_075
const EARTH_MOON_DISTANCE_KM = 384_400
const ISS_ALTITUDE_KM = 408
const MARS_CLOSEST_DISTANCE_KM = 54_600_000

const WALKING_SPEED_KM_PER_HOUR = 4.8
const DRIVING_SPEED_KM_PER_HOUR = 88
const RAIL_SPEED_KM_PER_HOUR = 160
const FLIGHT_SPEED_KM_PER_HOUR = 850
const SPACECRAFT_SPEED_KM_PER_HOUR = 28_000

const WALKING_ROUTE_FACTOR = 1.18
const DRIVING_ROUTE_FACTOR = 1.13
const RAIL_ROUTE_FACTOR = 1.08

const destinations = [
  { city: 'Berlin', lat: 52.52, lng: 13.405 },
  { city: 'Prague', lat: 50.0755, lng: 14.4378 },
  { city: 'Vienna', lat: 48.2082, lng: 16.3738 },
  { city: 'Budapest', lat: 47.4979, lng: 19.0402 },
  { city: 'Munich', lat: 48.1374, lng: 11.5755 },
  { city: 'Paris', lat: 48.8566, lng: 2.3522 },
  { city: 'Rome', lat: 41.9028, lng: 12.4964 },
  { city: 'Madrid', lat: 40.4168, lng: -3.7038 },
  { city: 'Barcelona', lat: 41.3874, lng: 2.1686 },
  { city: 'Amsterdam', lat: 52.3676, lng: 4.9041 },
  { city: 'Copenhagen', lat: 55.6761, lng: 12.5683 },
  { city: 'Stockholm', lat: 59.3293, lng: 18.0686 },
  { city: 'Oslo', lat: 59.9139, lng: 10.7522 },
  { city: 'London', lat: 51.5072, lng: -0.1276 },
  { city: 'Lisbon', lat: 38.7223, lng: -9.1393 },
  { city: 'Athens', lat: 37.9838, lng: 23.7275 },
  { city: 'New York', lat: 40.7128, lng: -74.006 },
  { city: 'Dubai', lat: 25.2048, lng: 55.2708 },
  { city: 'Tokyo', lat: 35.6762, lng: 139.6503 },
]

type TravelMode = 'walk' | 'drive' | 'rail' | 'flight' | 'space'

type ReachableDestination = {
  city: string
  distanceKm: number
  hoursNeeded: number
}

export type FunFact = {
  mode: TravelMode
  text: string
  hoursNeeded: number
}

type Translate = (key: string, options?: Record<string, unknown>) => string

const toRadians = (value: number) => (value * Math.PI) / 180

const haversineDistanceKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) => {
  const earthRadiusKm = 6371
  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return earthRadiusKm * c
}

const getReachableDestinations = (
  currentCity: { name: string; lat: number; lng: number },
  speedKmPerHour: number,
  routeFactor: number,
  maxHours: number,
) =>
  destinations
    .filter((destination) => destination.city !== currentCity.name)
    .map<ReachableDestination>((destination) => {
      const distanceKm =
        haversineDistanceKm(
          currentCity.lat,
          currentCity.lng,
          destination.lat,
          destination.lng,
        ) * routeFactor
      const hoursNeeded = distanceKm / speedKmPerHour

      return {
        city: destination.city,
        distanceKm,
        hoursNeeded,
      }
    })
    .filter((destination) => destination.hoursNeeded <= maxHours)
    .sort((left, right) => right.distanceKm - left.distanceKm)

const pickRandom = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]

const pickBestMatchedFact = (facts: FunFact[], totalHours: number) => {
  if (facts.length === 0) {
    return null
  }

  const sortedByFit = [...facts].sort((left, right) => {
    const leftDelta = left.hoursNeeded - totalHours
    const rightDelta = right.hoursNeeded - totalHours
    const leftPriority = leftDelta >= 0 ? 0 : 1
    const rightPriority = rightDelta >= 0 ? 0 : 1

    if (leftPriority !== rightPriority) {
      return leftPriority - rightPriority
    }

    if (leftDelta >= 0 && rightDelta >= 0) {
      return leftDelta - rightDelta
    }

    return Math.abs(leftDelta) - Math.abs(rightDelta)
  })

  const bestMatch = sortedByFit[0]
  const candidatePool = sortedByFit.filter((fact) => {
    const delta = fact.hoursNeeded - totalHours
    const bestDelta = bestMatch.hoursNeeded - totalHours

    if (bestDelta >= 0) {
      return delta >= 0 && delta <= bestDelta + Math.max(6, totalHours * 0.12)
    }

    return delta <= 0 && Math.abs(delta) <= Math.abs(bestDelta) + Math.max(4, totalHours * 0.08)
  })

  return pickRandom(candidatePool.slice(0, 4))
}

const pickClosestDestination = (
  reachable: ReachableDestination[],
  totalHours: number,
) => {
  if (reachable.length === 0) {
    return null
  }

  const sortedByHours = [...reachable].sort((left, right) => left.hoursNeeded - right.hoursNeeded)
  const firstAtOrAbove = sortedByHours.find((destination) => destination.hoursNeeded >= totalHours)

  if (firstAtOrAbove) {
    return firstAtOrAbove
  }

  return sortedByHours[sortedByHours.length - 1]
}

const buildWalkFact = (
  currentCity: { name: string; lat: number; lng: number },
  totalHours: number,
  t: Translate,
): FunFact | null => {
  const reachable = getReachableDestinations(
    currentCity,
    WALKING_SPEED_KM_PER_HOUR,
    WALKING_ROUTE_FACTOR,
    totalHours,
  )

  if (reachable.length === 0) {
    return null
  }

  const candidate = pickClosestDestination(reachable, totalHours)

  if (!candidate) {
    return null
  }

  return {
    mode: 'walk',
    text: t('overview.storyFacts.walk', {
      fromCity: currentCity.name,
      toCity: candidate.city,
      hours: Math.round(candidate.hoursNeeded),
    }),
    hoursNeeded: candidate.hoursNeeded,
  }
}

const buildDriveFact = (
  currentCity: { name: string; lat: number; lng: number },
  totalHours: number,
  t: Translate,
): FunFact | null => {
  const reachable = getReachableDestinations(
    currentCity,
    DRIVING_SPEED_KM_PER_HOUR,
    DRIVING_ROUTE_FACTOR,
    totalHours,
  ).filter((destination) => destination.hoursNeeded >= 2)

  if (reachable.length === 0) {
    return null
  }

  const candidate = pickClosestDestination(reachable, totalHours)

  if (!candidate) {
    return null
  }

  return {
    mode: 'drive',
    text: t('overview.storyFacts.drive', {
      fromCity: currentCity.name,
      toCity: candidate.city,
      hours: Math.round(candidate.hoursNeeded),
    }),
    hoursNeeded: candidate.hoursNeeded,
  }
}

const buildRailFact = (
  currentCity: { name: string; lat: number; lng: number },
  totalHours: number,
  t: Translate,
): FunFact | null => {
  const reachable = getReachableDestinations(
    currentCity,
    RAIL_SPEED_KM_PER_HOUR,
    RAIL_ROUTE_FACTOR,
    totalHours,
  ).filter((destination) => destination.hoursNeeded >= 2)

  if (reachable.length === 0) {
    return null
  }

  const candidate = pickClosestDestination(reachable, totalHours)

  if (!candidate) {
    return null
  }

  return {
    mode: 'rail',
    text: t('overview.storyFacts.rail', {
      fromCity: currentCity.name,
      toCity: candidate.city,
      hours: Math.round(candidate.hoursNeeded),
    }),
    hoursNeeded: candidate.hoursNeeded,
  }
}

const buildFlightFact = (
  currentCity: { name: string; lat: number; lng: number },
  totalHours: number,
  t: Translate,
): FunFact | null => {
  const reachable = getReachableDestinations(
    currentCity,
    FLIGHT_SPEED_KM_PER_HOUR,
    1,
    totalHours,
  ).filter((destination) => destination.hoursNeeded >= 1.5)

  if (reachable.length === 0) {
    return null
  }

  const candidate = pickClosestDestination(reachable, totalHours)

  if (!candidate) {
    return null
  }

  return {
    mode: 'flight',
    text: t('overview.storyFacts.flight', {
      fromCity: currentCity.name,
      toCity: candidate.city,
      hours: candidate.hoursNeeded.toFixed(1),
    }),
    hoursNeeded: candidate.hoursNeeded,
  }
}

const buildSpaceFact = (totalHours: number, t: Translate): FunFact | null => {
  const closestOrbitHours = EARTH_CIRCUMFERENCE_KM / SPACECRAFT_SPEED_KM_PER_HOUR
  const moonHours = EARTH_MOON_DISTANCE_KM / SPACECRAFT_SPEED_KM_PER_HOUR
  const marsHours = MARS_CLOSEST_DISTANCE_KM / SPACECRAFT_SPEED_KM_PER_HOUR
  const spaceThresholds = [
    {
      hoursNeeded: closestOrbitHours,
      text: t('overview.storyFacts.spaceOrbitSingle'),
    },
    {
      hoursNeeded: moonHours,
      text: t('overview.storyFacts.spaceMoon'),
    },
    {
      hoursNeeded: marsHours,
      text: t('overview.storyFacts.spaceMars'),
    },
  ]

  const nextThreshold = spaceThresholds.find((threshold) => threshold.hoursNeeded >= totalHours)

  if (nextThreshold) {
    return {
      mode: 'space',
      text: nextThreshold.text,
      hoursNeeded: nextThreshold.hoursNeeded,
    }
  }

  const spaceDistanceKm = totalHours * SPACECRAFT_SPEED_KM_PER_HOUR

  if (spaceDistanceKm >= ISS_ALTITUDE_KM) {
    const orbits = Math.max(1, Math.floor(spaceDistanceKm / EARTH_CIRCUMFERENCE_KM))
    const hoursNeeded = orbits >= 1 ? orbits * closestOrbitHours : ISS_ALTITUDE_KM / SPACECRAFT_SPEED_KM_PER_HOUR

    return {
      mode: 'space',
      text:
        orbits >= 1
          ? t('overview.storyFacts.spaceOrbitCount', { count: orbits })
          : t('overview.storyFacts.spaceIss'),
      hoursNeeded,
    }
  }

  return null
}

export const buildFunFact = (
  summary: LibrarySummary,
  currentCity: { name: string; lat: number; lng: number } | null,
  t: Translate,
) => {
  const totalMinutes = summary.moviesWatchMinutes + summary.seriesWatchMinutes

  if (totalMinutes <= 0) {
    return null
  }

  const totalHours = totalMinutes / 60
  const facts: FunFact[] = []

  if (currentCity) {
    const walkFact = buildWalkFact(currentCity, totalHours, t)
    const driveFact = buildDriveFact(currentCity, totalHours, t)
    const railFact = buildRailFact(currentCity, totalHours, t)
    const flightFact = buildFlightFact(currentCity, totalHours, t)

    if (walkFact) facts.push(walkFact)
    if (driveFact) facts.push(driveFact)
    if (railFact) facts.push(railFact)
    if (flightFact) facts.push(flightFact)
  }

  const spaceFact = buildSpaceFact(totalHours, t)
  if (spaceFact) {
    facts.push(spaceFact)
  }

  if (facts.length === 0) {
    return null
  }

  return pickBestMatchedFact(facts, totalHours)
}
