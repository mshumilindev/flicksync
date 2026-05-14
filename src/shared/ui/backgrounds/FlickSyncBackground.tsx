import { useEffect, useRef, useState } from 'react'

import bgImage from '@/assets/bg.png'

type ParticleDepth = 'far' | 'mid' | 'near'

type StaticStar = {
  x: number
  y: number
  size: number
  alpha: number
  tintMix: number
  depth: ParticleDepth
  softness: number
}

type BandStar = {
  x: number
  y: number
  size: number
  alpha: number
  tintMix: number
  depth: ParticleDepth
  softness: number
}

type TwinkleStar = {
  baseX: number
  baseY: number
  size: number
  alpha: number
  tintMix: number
  depth: ParticleDepth
  softness: number
  phase: number
  pulseSpeed: number
  pulseStrength: number
  driftRadiusX: number
  driftRadiusY: number
  driftSpeedX: number
  driftSpeedY: number
}

type NebulaCloud = {
  progress: number
  offset: number
  radius: number
  tintMix: number
  alpha: number
  phase: number
  speed: number
  stretchX: number
  stretchY: number
}

type MouseState = {
  x: number
  y: number
  targetX: number
  targetY: number
}

const FIELD_STAR_COUNT = 4400
const BAND_STAR_COUNT = 11200
const MICRO_STAR_COUNT = 8400
const TWINKLE_STAR_COUNT = 360
const NEBULA_CLOUD_COUNT = 16

const DPR_LIMIT = 1.1
const TARGET_FPS = 60
const STAR_SIZE_MULTIPLIER = 2

type DensityProfile = {
  fieldStars: number
  bandStars: number
  microStars: number
  twinkleStars: number
  nebulaClouds: number
}

type PreparedScene = {
  staticLayer: HTMLCanvasElement
  fieldStars: StaticStar[]
  microStars: StaticStar[]
  bandStars: BandStar[]
  twinkleStars: TwinkleStar[]
  nebulaClouds: NebulaCloud[]
}

type RuntimeBackgroundProfile = {
  backgroundMode: 'dynamic' | 'static'
  densityScale: number
  dprLimit: number
  targetFps: number
  parallaxStrength: number
}

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max)
}

const lerp = (a: number, b: number, t: number) => {
  return a + (b - a) * t
}

const easeInOut = (t: number) => {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

const randomBetween = (min: number, max: number) => {
  return lerp(min, max, Math.random())
}

const randomNormal = () => {
  let u = 0
  let v = 0

  while (u === 0) u = Math.random()
  while (v === 0) v = Math.random()

  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

const getDepthBySize = (size: number): ParticleDepth => {
  if (size >= 1.85) {
    return 'near'
  }

  if (size >= 0.8) {
    return 'mid'
  }

  return 'far'
}

const getDepthParallaxMultiplier = (depth: ParticleDepth) => {
  if (depth === 'near') {
    return 1
  }

  if (depth === 'mid') {
    return 0.55
  }

  return 0.24
}

const getBandPoint = (
  width: number,
  height: number,
  progress: number,
  offset: number,
) => {
  const minSide = Math.min(width, height)

  const startX = -width * 0.08
  const endX = width * 1.06
  const startY = height * 0.15
  const endY = height * 0.86

  const baseX = lerp(startX, endX, progress)
  const baseY = lerp(startY, endY, progress)

  const waveA = Math.sin(progress * Math.PI * 1.25 + 0.42) * minSide * 0.03
  const waveB = Math.sin(progress * Math.PI * 3.2 + 1.18) * minSide * 0.008
  const waveY = waveA + waveB

  const tangentX = endX - startX
  const tangentY =
    endY -
    startY +
    Math.cos(progress * Math.PI * 1.25 + 0.42) * minSide * 0.02
  const tangentLength = Math.hypot(tangentX, tangentY) || 1

  const normalX = -tangentY / tangentLength
  const normalY = tangentX / tangentLength

  return {
    x: baseX + normalX * offset,
    y: baseY + waveY + normalY * offset,
  }
}

const getBandHalfWidth = (width: number, height: number, progress: number) => {
  const minSide = Math.min(width, height)
  const core = Math.sin(progress * Math.PI)
  const emphasis = easeInOut(core)

  return lerp(minSide * 0.045, minSide * 0.095, emphasis)
}

const getBandMetricsAtPoint = (
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  const samples = 56
  let nearestDistance = Number.POSITIVE_INFINITY
  let nearestProgress = 0

  for (let i = 0; i <= samples; i += 1) {
    const progress = i / samples
    const point = getBandPoint(width, height, progress, 0)
    const distance = Math.hypot(x - point.x, y - point.y)

    if (distance < nearestDistance) {
      nearestDistance = distance
      nearestProgress = progress
    }
  }

  const halfWidth = getBandHalfWidth(width, height, nearestProgress)
  const normalizedDistance = clamp(nearestDistance / halfWidth, 0, 3)
  const density = Math.exp(-(normalizedDistance * normalizedDistance) * 2.2)

  return {
    progress: nearestProgress,
    halfWidth,
    normalizedDistance,
    density,
  }
}

const getTintMix = (x: number, y: number, width: number, height: number) => {
  const { density, progress } = getBandMetricsAtPoint(x, y, width, height)

  const bottomRightPurple =
    clamp(
      1 - Math.hypot(width - x, height - y) / (Math.max(width, height) * 0.48),
      0,
      1,
    ) * 0.95

  const topLeftPurple =
    clamp(1 - Math.hypot(x, y) / (Math.max(width, height) * 0.34), 0, 1) * 0.52

  const bandPurpleBias = Math.pow(progress, 1.35) * 0.8
  const bandMix = density * bandPurpleBias

  return clamp(Math.max(bottomRightPurple, topLeftPurple) + bandMix, 0, 1)
}

const mixColor = (tintMix: number) => {
  const orange = { r: 255, g: 122, b: 26 }
  const purple = { r: 124, g: 70, b: 255 }

  return {
    r: Math.round(lerp(orange.r, purple.r, tintMix)),
    g: Math.round(lerp(orange.g, purple.g, tintMix)),
    b: Math.round(lerp(orange.b, purple.b, tintMix)),
  }
}

const getRuntimeBackgroundProfile = (
  width: number,
  height: number,
): RuntimeBackgroundProfile => {
  const hardwareConcurrency =
    typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number'
      ? navigator.hardwareConcurrency
      : 8
  const deviceMemory =
    typeof navigator !== 'undefined' && typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === 'number'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
      : 8
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const cpuScore = clamp((hardwareConcurrency - 2) / 10, 0.28, 1)
  const memoryScore = clamp((deviceMemory - 2) / 10, 0.28, 1)
  const viewportScore = clamp((width * height) / (1920 * 1080), 0.72, 1.18)
  const baseScore = clamp(((cpuScore * 0.58 + memoryScore * 0.42) / viewportScore), 0.34, 1)

  if (reducedMotion) {
    return {
      backgroundMode: 'static',
      densityScale: 0.42,
      dprLimit: 0.9,
      targetFps: 24,
      parallaxStrength: 0.2,
    }
  }

  if (baseScore >= 0.82) {
    return {
      backgroundMode: 'dynamic',
      densityScale: 1,
      dprLimit: 1.1,
      targetFps: 60,
      parallaxStrength: 1,
    }
  }

  if (baseScore >= 0.6) {
    return {
      backgroundMode: 'dynamic',
      densityScale: 0.78,
      dprLimit: 0.96,
      targetFps: 48,
      parallaxStrength: 0.82,
    }
  }

  return {
    backgroundMode: 'static',
    densityScale: 0.56,
    dprLimit: 0.84,
    targetFps: 36,
    parallaxStrength: 0.64,
  }
}

const getDensityProfile = (
  width: number,
  height: number,
  densityScale: number,
): DensityProfile => {
  const areaScale = clamp((width * height) / (1440 * 900), 0.72, 1)
  const effectiveScale = areaScale * densityScale

  return {
    fieldStars: Math.max(1200, Math.round(FIELD_STAR_COUNT * effectiveScale)),
    bandStars: Math.max(3200, Math.round(BAND_STAR_COUNT * effectiveScale)),
    microStars: Math.max(2400, Math.round(MICRO_STAR_COUNT * effectiveScale)),
    twinkleStars: Math.max(80, Math.round(TWINKLE_STAR_COUNT * effectiveScale)),
    nebulaClouds: Math.max(4, Math.round(NEBULA_CLOUD_COUNT * effectiveScale)),
  }
}

const createFieldStars = (width: number, height: number, count: number): StaticStar[] => {
  const stars: StaticStar[] = []

  for (let i = 0; i < count; i += 1) {
    const x = Math.random() * width
    const y = Math.random() * height

    const bandMetrics = getBandMetricsAtPoint(x, y, width, height)
    const bandDensity = bandMetrics.density

    const outsideBandFactor = Math.pow(1 - bandDensity, 0.28)
    const prominence = lerp(0.78, 1.9, outsideBandFactor)

    const tintMix = clamp(
      getTintMix(x, y, width, height) * lerp(0.32, 0.18, outsideBandFactor),
      0,
      1,
    )

    const roll = Math.random()
    let size = 0
    let alpha = 0
    let softness = 0

    if (roll > 0.992) {
      size = randomBetween(1.12, 1.22) * STAR_SIZE_MULTIPLIER * prominence
      alpha = randomBetween(0.22, 0.34) * lerp(0.9, 1.34, outsideBandFactor)
      softness = lerp(0.1, 0.05, outsideBandFactor)
    } else if (roll > 0.925) {
      size = randomBetween(0.9, 0.98) * STAR_SIZE_MULTIPLIER * prominence
      alpha = randomBetween(0.12, 0.2) * lerp(0.9, 1.3, outsideBandFactor)
      softness = lerp(0.16, 0.08, outsideBandFactor)
    } else if (roll > 0.64) {
      size = randomBetween(0.72, 0.78) * STAR_SIZE_MULTIPLIER * prominence
      alpha = randomBetween(0.075, 0.125) * lerp(0.92, 1.24, outsideBandFactor)
      softness = lerp(0.22, 0.14, outsideBandFactor)
    } else if (roll > 0.24) {
      size = randomBetween(0.6, 0.65) * STAR_SIZE_MULTIPLIER * prominence
      alpha = randomBetween(0.045, 0.08) * lerp(0.94, 1.2, outsideBandFactor)
      softness = lerp(0.28, 0.2, outsideBandFactor)
    } else {
      size = randomBetween(0.5, 0.54) * STAR_SIZE_MULTIPLIER * prominence
      alpha = randomBetween(0.026, 0.05) * lerp(0.96, 1.18, outsideBandFactor)
      softness = lerp(0.34, 0.24, outsideBandFactor)
    }

    stars.push({
      x,
      y,
      size,
      alpha,
      tintMix,
      depth: getDepthBySize(size / STAR_SIZE_MULTIPLIER),
      softness,
    })
  }

  return stars
}

const createBandStars = (width: number, height: number, count: number): BandStar[] => {
  const stars: BandStar[] = []

  for (let i = 0; i < count; i += 1) {
    const progress = Math.random()
    const halfWidth = getBandHalfWidth(width, height, progress)

    const distributionRoll = Math.random()
    const offset =
      distributionRoll > 0.85
        ? randomNormal() * halfWidth * randomBetween(0.7, 1.25)
        : distributionRoll > 0.48
          ? randomNormal() * halfWidth * randomBetween(0.28, 0.72)
          : randomNormal() * halfWidth * randomBetween(0.08, 0.26)

    const point = getBandPoint(width, height, progress, offset)
    const centerFactor = 1 - clamp(Math.abs(offset) / (halfWidth * 1.2), 0, 1)

    const sizeRoll = Math.random()
    let size = 0
    let alpha = 0
    let softness = 0

    if (sizeRoll > 0.9965) {
      size = randomBetween(2.3, 3.0) * STAR_SIZE_MULTIPLIER
      alpha = randomBetween(0.45, 0.88) * lerp(0.9, 1.28, centerFactor)
      softness = 0.06
    } else if (sizeRoll > 0.975) {
      size = randomBetween(1.45, 2.15) * STAR_SIZE_MULTIPLIER
      alpha = randomBetween(0.24, 0.52) * lerp(0.9, 1.2, centerFactor)
      softness = 0.12
    } else if (sizeRoll > 0.84) {
      size = randomBetween(0.82, 1.38) * STAR_SIZE_MULTIPLIER
      alpha = randomBetween(0.11, 0.28) * lerp(0.92, 1.14, centerFactor)
      softness = 0.24
    } else if (sizeRoll > 0.48) {
      size = randomBetween(0.34, 0.78) * STAR_SIZE_MULTIPLIER
      alpha = randomBetween(0.05, 0.14) * lerp(0.92, 1.1, centerFactor)
      softness = 0.48
    } else {
      size = randomBetween(0.12, 0.33) * STAR_SIZE_MULTIPLIER
      alpha = randomBetween(0.02, 0.075) * lerp(0.94, 1.08, centerFactor)
      softness = 0.78
    }

    stars.push({
      x: point.x,
      y: point.y,
      size,
      alpha,
      tintMix: getTintMix(point.x, point.y, width, height),
      depth: getDepthBySize(size / STAR_SIZE_MULTIPLIER),
      softness,
    })
  }

  return stars
}

const createMicroStars = (width: number, height: number, count: number): StaticStar[] => {
  const stars: StaticStar[] = []

  for (let i = 0; i < count; i += 1) {
    const inBand = Math.random() < 0.9

    let x = 0
    let y = 0
    let tintMix = 0
    let alpha = 0

    if (inBand) {
      const progress = Math.random()
      const halfWidth = getBandHalfWidth(width, height, progress)
      const offset = randomNormal() * halfWidth * randomBetween(0.18, 1.6)
      const point = getBandPoint(width, height, progress, offset)

      x = point.x
      y = point.y
      tintMix = getTintMix(x, y, width, height)
      alpha = randomBetween(0.02, 0.065)
    } else {
      x = Math.random() * width
      y = Math.random() * height
      tintMix = clamp(getTintMix(x, y, width, height) * 0.45, 0, 1)
      alpha = randomBetween(0.008, 0.026)
    }

    const size = randomBetween(0.06, 0.16) * STAR_SIZE_MULTIPLIER

    stars.push({
      x,
      y,
      size,
      alpha,
      tintMix,
      depth: 'far',
      softness: randomBetween(0.82, 1),
    })
  }

  return stars
}

const createTwinkleStars = (width: number, height: number, count: number): TwinkleStar[] => {
  const stars: TwinkleStar[] = []

  while (stars.length < count) {
    const bandBias = Math.random() < 0.84

    let x = 0
    let y = 0
    let centerFactor = 0.45
    let isInBand = false

    if (bandBias) {
      const progress = Math.random()
      const halfWidth = getBandHalfWidth(width, height, progress)
      const offset = randomNormal() * halfWidth * randomBetween(0.08, 1.0)
      const point = getBandPoint(width, height, progress, offset)

      x = point.x
      y = point.y
      centerFactor = 1 - clamp(Math.abs(offset) / (halfWidth * 1.08), 0, 1)
      isInBand = true
    } else {
      x = Math.random() * width
      y = Math.random() * height
    }

    const sizeRoll = Math.random()
    let size = 0
    let alpha = 0
    let softness = 0

    if (sizeRoll > 0.965) {
      size = randomBetween(1.4, 2.05) * STAR_SIZE_MULTIPLIER
      alpha = randomBetween(0.24, 0.52) * lerp(0.92, 1.18, centerFactor)
      softness = 0.08
    } else if (sizeRoll > 0.72) {
      size = randomBetween(0.72, 1.32) * STAR_SIZE_MULTIPLIER
      alpha = randomBetween(0.12, 0.28) * lerp(0.92, 1.12, centerFactor)
      softness = 0.2
    } else {
      size = randomBetween(0.24, 0.7) * STAR_SIZE_MULTIPLIER
      alpha = randomBetween(0.05, 0.14)
      softness = 0.46
    }

    const baseSize = size / STAR_SIZE_MULTIPLIER
    const depth = getDepthBySize(baseSize)

    if (!isInBand || depth !== 'near') {
      continue
    }

    stars.push({
      baseX: x,
      baseY: y,
      size,
      alpha,
      tintMix: getTintMix(x, y, width, height),
      depth,
      softness,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: randomBetween(1.2, 2.4),
      pulseStrength: randomBetween(0.65, 1.0),
      driftRadiusX: randomBetween(2.2, 5.5),
      driftRadiusY: randomBetween(1.8, 4.6),
      driftSpeedX: randomBetween(0.18, 0.42),
      driftSpeedY: randomBetween(0.16, 0.38),
    })
  }

  return stars
}

const createNebulaClouds = (count: number): NebulaCloud[] => {
  const clouds: NebulaCloud[] = []

  for (let i = 0; i < count; i += 1) {
    clouds.push({
      progress: Math.random(),
      offset: randomNormal() * randomBetween(0, 34),
      radius: randomBetween(110, 260),
      tintMix: clamp(Math.random() * 0.9 + 0.04, 0, 1),
      alpha: randomBetween(0.018, 0.05),
      phase: Math.random() * Math.PI * 2,
      speed: randomBetween(0.08, 0.18),
      stretchX: randomBetween(1.8, 2.7),
      stretchY: randomBetween(0.34, 0.7),
    })
  }

  return clouds
}

const drawBackground = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
) => {
  const gradient = ctx.createLinearGradient(0, 0, 0, height)
  gradient.addColorStop(0, '#020611')
  gradient.addColorStop(0.55, '#020814')
  gradient.addColorStop(1, '#01040d')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  const topLeftAmbient = ctx.createRadialGradient(
    width * 0.08 + Math.sin(t * 0.05) * 18,
    height * 0.06 + Math.cos(t * 0.06) * 14,
    0,
    width * 0.08,
    height * 0.06,
    Math.max(width, height) * 0.35,
  )
  topLeftAmbient.addColorStop(0, 'rgba(86,44,170,0.09)')
  topLeftAmbient.addColorStop(0.42, 'rgba(86,44,170,0.03)')
  topLeftAmbient.addColorStop(1, 'rgba(86,44,170,0)')
  ctx.fillStyle = topLeftAmbient
  ctx.fillRect(0, 0, width, height)

  const bottomRightAmbient = ctx.createRadialGradient(
    width * 0.92 + Math.cos(t * 0.06) * 18,
    height * 0.92 + Math.sin(t * 0.05) * 14,
    0,
    width * 0.92,
    height * 0.92,
    Math.max(width, height) * 0.36,
  )
  bottomRightAmbient.addColorStop(0, 'rgba(124,70,255,0.12)')
  bottomRightAmbient.addColorStop(0.4, 'rgba(124,70,255,0.04)')
  bottomRightAmbient.addColorStop(1, 'rgba(124,70,255,0)')
  ctx.fillStyle = bottomRightAmbient
  ctx.fillRect(0, 0, width, height)
}

const drawStar = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  alpha: number,
  tintMix: number,
  depth: ParticleDepth,
  softness: number,
) => {
  const { r, g, b } = mixColor(tintMix)

  if (depth === 'near') {
    const coreRadius = Math.max(1, size * 0.52)

    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`
    ctx.beginPath()
    ctx.arc(x, y, coreRadius, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = `rgba(255,255,255,${clamp(alpha * 0.9, 0, 1)})`
    ctx.beginPath()
    ctx.arc(x, y, Math.max(0.5, coreRadius * 0.42), 0, Math.PI * 2)
    ctx.fill()

    return
  }

  if (depth === 'mid') {
    const radius = Math.max(0.9, size * lerp(0.62, 0.92, softness))
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
    gradient.addColorStop(0, `rgba(255,255,255,${alpha * 0.4})`)
    gradient.addColorStop(0.16, `rgba(${r}, ${g}, ${b}, ${alpha})`)
    gradient.addColorStop(0.52, `rgba(${r}, ${g}, ${b}, ${alpha * 0.44})`)
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
    return
  }

  const radius = Math.max(0.7, size * lerp(1.15, 2.4, softness))
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, `rgba(255,255,255,${alpha * 0.58})`)
  gradient.addColorStop(0.14, `rgba(${r}, ${g}, ${b}, ${alpha})`)
  gradient.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, ${alpha * 0.42})`)
  gradient.addColorStop(0.82, `rgba(${r}, ${g}, ${b}, ${alpha * 0.1})`)
  gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

const drawNebulaStamp = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  tintMix: number,
  alpha: number,
  stretchX: number,
  stretchY: number,
) => {
  const { r, g, b } = mixColor(tintMix)

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(stretchX, stretchY)

  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
  gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`)
  gradient.addColorStop(0.14, `rgba(${r}, ${g}, ${b}, ${alpha * 0.72})`)
  gradient.addColorStop(0.34, `rgba(${r}, ${g}, ${b}, ${alpha * 0.3})`)
  gradient.addColorStop(0.72, `rgba(${r}, ${g}, ${b}, ${alpha * 0.08})`)
  gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

const drawStaticNebulaBase = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) => {
  const minSide = Math.min(width, height)

  ctx.save()
  ctx.globalCompositeOperation = 'screen'

  for (let i = 0; i < 95; i += 1) {
    const progress = i / 94
    const halfWidth = getBandHalfWidth(width, height, progress)
    const point = getBandPoint(
      width,
      height,
      progress,
      randomNormal() * halfWidth * randomBetween(0.18, 0.72),
    )

    drawNebulaStamp(
      ctx,
      point.x + randomNormal() * 16,
      point.y + randomNormal() * 12,
      randomBetween(minSide * 0.045, minSide * 0.12),
      clamp(0.02 + progress * 0.78, 0, 1),
      randomBetween(0.01, 0.028),
      randomBetween(1.9, 2.9),
      randomBetween(0.34, 0.62),
    )
  }

  for (let i = 0; i < 34; i += 1) {
    const progress = i / 33
    const halfWidth = getBandHalfWidth(width, height, progress)
    const point = getBandPoint(
      width,
      height,
      progress,
      randomNormal() * halfWidth * randomBetween(0.06, 0.34),
    )

    drawNebulaStamp(
      ctx,
      point.x,
      point.y,
      randomBetween(minSide * 0.08, minSide * 0.16),
      clamp(0.08 + progress * 0.75, 0, 1),
      randomBetween(0.02, 0.04),
      randomBetween(2.2, 3.2),
      randomBetween(0.28, 0.48),
    )
  }

  ctx.restore()
}

const drawStaticStarsLayer = (
  ctx: CanvasRenderingContext2D,
  fieldStars: StaticStar[],
  microStars: StaticStar[],
) => {
  for (let i = 0; i < microStars.length; i += 1) {
    const star = microStars[i]
    drawStar(
      ctx,
      star.x,
      star.y,
      star.size,
      star.alpha,
      star.tintMix,
      star.depth,
      star.softness,
    )
  }

  for (let i = 0; i < fieldStars.length; i += 1) {
    const star = fieldStars[i]
    drawStar(
      ctx,
      star.x,
      star.y,
      star.size,
      star.alpha,
      star.tintMix,
      star.depth,
      star.softness,
    )
  }
}

const drawBandStars = (
  ctx: CanvasRenderingContext2D,
  stars: BandStar[],
  parallaxX: number,
  parallaxY: number,
) => {
  for (let i = 0; i < stars.length; i += 1) {
    const star = stars[i]
    const depthFactor = getDepthParallaxMultiplier(star.depth)
    const offsetX = parallaxX * depthFactor
    const offsetY = parallaxY * depthFactor

    drawStar(
      ctx,
      star.x + offsetX,
      star.y + offsetY,
      star.size,
      star.alpha,
      star.tintMix,
      star.depth,
      star.softness,
    )
  }
}

const drawAnimatedNebula = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  clouds: NebulaCloud[],
  parallaxX: number,
  parallaxY: number,
) => {
  ctx.save()
  ctx.globalCompositeOperation = 'screen'

  for (let i = 0; i < clouds.length; i += 1) {
    const cloud = clouds[i]

    const animatedProgress =
      cloud.progress +
      Math.sin(t * cloud.speed + cloud.phase) * 0.018 +
      Math.cos(t * cloud.speed * 0.72 + cloud.phase * 1.1) * 0.01

    const progress = ((animatedProgress % 1) + 1) % 1
    const halfWidth = getBandHalfWidth(width, height, progress)

    const animatedOffset =
      cloud.offset +
      Math.sin(t * cloud.speed * 1.55 + cloud.phase) * halfWidth * 0.2 +
      Math.cos(t * cloud.speed * 0.92 + cloud.phase * 1.26) * halfWidth * 0.1

    const point = getBandPoint(width, height, progress, animatedOffset)
    const pulse = 0.84 + Math.sin(t * cloud.speed * 2.1 + cloud.phase) * 0.22
    const cloudParallaxFactor = lerp(0.35, 0.95, clamp(cloud.alpha / 0.05, 0, 1))

    drawNebulaStamp(
      ctx,
      point.x + parallaxX * cloudParallaxFactor * 0.4,
      point.y + parallaxY * cloudParallaxFactor * 0.4,
      cloud.radius * pulse,
      cloud.tintMix,
      cloud.alpha * pulse,
      cloud.stretchX,
      cloud.stretchY,
    )
  }

  ctx.restore()
}

const drawTwinkleStars = (
  ctx: CanvasRenderingContext2D,
  stars: TwinkleStar[],
  t: number,
  parallaxX: number,
  parallaxY: number,
) => {
  for (let i = 0; i < stars.length; i += 1) {
    const star = stars[i]

    const pulsePrimary = Math.sin(t * star.pulseSpeed + star.phase)
    const pulseSecondary = Math.sin(
      t * star.pulseSpeed * 0.56 + star.phase * 1.7,
    )
    const pulse =
      1 +
      pulsePrimary * star.pulseStrength +
      pulseSecondary * (star.pulseStrength * 0.42)

    const driftX =
      Math.sin(t * star.driftSpeedX + star.phase) * star.driftRadiusX +
      Math.cos(t * star.driftSpeedX * 0.48 + star.phase * 1.16) *
      star.driftRadiusX *
      0.34

    const driftY =
      Math.cos(t * star.driftSpeedY + star.phase * 1.05) * star.driftRadiusY +
      Math.sin(t * star.driftSpeedY * 0.58 + star.phase * 0.84) *
      star.driftRadiusY *
      0.3

    const depthFactor = getDepthParallaxMultiplier(star.depth)
    const x = star.baseX + driftX + parallaxX * depthFactor * 1.15
    const y = star.baseY + driftY + parallaxY * depthFactor * 1.15
    const prominence = clamp(star.size / (STAR_SIZE_MULTIPLIER * 2.05), 0.24, 1)
    const glowBoost = lerp(0.96, 1.34, prominence)
    const sizePulse = lerp(0.2, 0.42, prominence)
    const alphaPulse = lerp(0.44, 0.9, prominence)

    drawStar(
      ctx,
      x,
      y,
      star.size * clamp(0.8 + pulse * sizePulse, 0.78, 2.05) * glowBoost,
      clamp(star.alpha * (0.7 + pulse * alphaPulse), 0, 1),
      star.tintMix,
      star.depth,
      star.softness,
    )
  }
}

const drawVignette = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) => {
  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.12,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.84,
  )

  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(0.7, 'rgba(0,0,0,0.08)')
  vignette.addColorStop(1, 'rgba(0,0,0,0.56)')

  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, width, height)
}

const createPreparedScene = (
  width: number,
  height: number,
  dpr: number,
  densityScale: number,
): PreparedScene | null => {
  const profile = getDensityProfile(width, height, densityScale)
  const staticLayer = document.createElement('canvas')

  staticLayer.width = Math.floor(width * dpr)
  staticLayer.height = Math.floor(height * dpr)

  const staticCtx = staticLayer.getContext('2d')
  if (!staticCtx) {
    return null
  }

  staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  staticCtx.clearRect(0, 0, width, height)

  const fieldStars = createFieldStars(width, height, profile.fieldStars)
  const microStars = createMicroStars(width, height, profile.microStars)
  const bandStars = createBandStars(width, height, profile.bandStars)
  const twinkleStars = createTwinkleStars(width, height, profile.twinkleStars)
  const nebulaClouds = createNebulaClouds(profile.nebulaClouds)

  drawStaticNebulaBase(staticCtx, width, height)
  drawStaticStarsLayer(staticCtx, fieldStars, microStars)

  return {
    staticLayer,
    fieldStars,
    microStars,
    bandStars,
    twinkleStars,
    nebulaClouds,
  }
}

const renderBackgroundFrame = (
  ctx: CanvasRenderingContext2D,
  scene: PreparedScene,
  width: number,
  height: number,
  time: number,
  parallaxX: number,
  parallaxY: number,
) => {
  const t = time * 0.001

  drawBackground(ctx, width, height, t)
  ctx.drawImage(scene.staticLayer, 0, 0, width, height)
  drawAnimatedNebula(ctx, width, height, t, scene.nebulaClouds, parallaxX, parallaxY)
  drawBandStars(ctx, scene.bandStars, parallaxX, parallaxY)
  drawTwinkleStars(ctx, scene.twinkleStars, t, parallaxX, parallaxY)
  drawVignette(ctx, width, height)
}

const FlickSyncBackground = () => {
  const [backgroundMode, setBackgroundMode] = useState<'dynamic' | 'static'>(() => {
    if (typeof window === 'undefined') {
      return 'dynamic'
    }

    return getRuntimeBackgroundProfile(window.innerWidth, window.innerHeight).backgroundMode
  })
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const staticLayerRef = useRef<HTMLCanvasElement | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  const fieldStarsRef = useRef<StaticStar[]>([])
  const microStarsRef = useRef<StaticStar[]>([])
  const bandStarsRef = useRef<BandStar[]>([])
  const twinkleStarsRef = useRef<TwinkleStar[]>([])
  const nebulaCloudsRef = useRef<NebulaCloud[]>([])
  const runtimeProfileRef = useRef<RuntimeBackgroundProfile>({
    backgroundMode: 'dynamic',
    densityScale: 1,
    dprLimit: DPR_LIMIT,
    targetFps: TARGET_FPS,
    parallaxStrength: 1,
  })

  const mouseRef = useRef<MouseState>({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  })

  const lastFrameTimeRef = useRef(0)
  const isVisibleRef = useRef(true)

  useEffect(() => {
    const syncRuntimeProfile = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const runtimeProfile = getRuntimeBackgroundProfile(width, height)

      runtimeProfileRef.current = runtimeProfile
      setBackgroundMode(runtimeProfile.backgroundMode)
    }

    syncRuntimeProfile()
    window.addEventListener('resize', syncRuntimeProfile)

    return () => {
      window.removeEventListener('resize', syncRuntimeProfile)
    }
  }, [])

  useEffect(() => {
    if (backgroundMode !== 'dynamic') {
      return
    }

    const canvas = canvasRef.current

    if (!canvas) {
      return
    }

    const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true })

    if (!ctx) {
      return
    }

    const staticLayer = document.createElement('canvas')
    staticLayerRef.current = staticLayer

    const updateMouseTarget = (clientX: number, clientY: number) => {
      const width = window.innerWidth || 1
      const height = window.innerHeight || 1

      const nx = clientX / width - 0.5
      const ny = clientY / height - 0.5

      mouseRef.current.targetX = nx
      mouseRef.current.targetY = ny
    }

    const handleMouseMove = (event: MouseEvent) => {
      updateMouseTarget(event.clientX, event.clientY)
    }

    const handleTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0]

      if (!touch) {
        return
      }

      updateMouseTarget(touch.clientX, touch.clientY)
    }

    const resize = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const runtimeProfile = runtimeProfileRef.current
      const dpr = Math.min(window.devicePixelRatio || 1, runtimeProfile.dprLimit)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const scene = createPreparedScene(
        width,
        height,
        dpr,
        runtimeProfile.densityScale,
      )
      if (!scene) {
        return
      }

      staticLayer.width = scene.staticLayer.width
      staticLayer.height = scene.staticLayer.height
      const staticCtx = staticLayer.getContext('2d')
      if (!staticCtx) {
        return
      }

      staticCtx.setTransform(1, 0, 0, 1, 0, 0)
      staticCtx.clearRect(0, 0, staticLayer.width, staticLayer.height)
      staticCtx.drawImage(scene.staticLayer, 0, 0)

      fieldStarsRef.current = scene.fieldStars
      microStarsRef.current = scene.microStars
      bandStarsRef.current = scene.bandStars
      twinkleStarsRef.current = scene.twinkleStars
      nebulaCloudsRef.current = scene.nebulaClouds

      lastFrameTimeRef.current = 0
    }

    const render = (time: number) => {
      if (!isVisibleRef.current) {
        animationFrameRef.current = window.requestAnimationFrame(render)
        return
      }

      const width = window.innerWidth
      const height = window.innerHeight
      const runtimeProfile = runtimeProfileRef.current

      mouseRef.current.x = lerp(mouseRef.current.x, mouseRef.current.targetX, 0.05)
      mouseRef.current.y = lerp(mouseRef.current.y, mouseRef.current.targetY, 0.05)

      const parallaxX = mouseRef.current.x * width * 0.02 * runtimeProfile.parallaxStrength
      const parallaxY = mouseRef.current.y * height * 0.02 * runtimeProfile.parallaxStrength
      const frameTime = 1000 / runtimeProfile.targetFps

      if (time - lastFrameTimeRef.current >= frameTime) {
        if (staticLayerRef.current) {
          const scene: PreparedScene = {
            staticLayer: staticLayerRef.current,
            fieldStars: fieldStarsRef.current,
            microStars: microStarsRef.current,
            bandStars: bandStarsRef.current,
            twinkleStars: twinkleStarsRef.current,
            nebulaClouds: nebulaCloudsRef.current,
          }

          renderBackgroundFrame(ctx, scene, width, height, time, parallaxX, parallaxY)
          lastFrameTimeRef.current = time
        }
      }

      animationFrameRef.current = window.requestAnimationFrame(render)
    }

    resize()

    const handleVisibilityChange = () => {
      isVisibleRef.current = document.visibilityState === 'visible'
    }

    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    animationFrameRef.current = window.requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('visibilitychange', handleVisibilityChange)

      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [backgroundMode])

  if (backgroundMode === 'static') {
    return (
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          backgroundImage: `url(${bgImage})`,
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
          transform: 'translateZ(0)',
        }}
      />
    )
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        pointerEvents: 'none',
        zIndex: 0,
        contain: 'strict',
        transform: 'translateZ(0)',
        willChange: 'opacity',
      }}
    />
  )
}

export default FlickSyncBackground
