import { isMobile } from '../desktop/viewport'
import type { Network, Point } from './network'
import {
  FLASH_SECONDS,
  POINTER_DISTANCE,
  createNetwork,
  fireNear,
  particleCount,
  removeParticles,
  resizeNetwork,
  stepNetwork,
} from './network'

const MAX_PIXEL_RATIO = 1.5 // sharper costs more than it shows on lines this thin
const MAX_PIXELS = 2_100_000 // about 1920x1080: the cost of showing a frame follows its size
const LINE_LEVELS = 5 // links are grouped by brightness, so each group is one draw call
const GLOW_SIZE = 48

// Frame spacing in milliseconds, a little under the target so no frame is skipped by rounding
const FULL_RATE = 12 // 60 per second, also on 120 Hz and faster screens
const RESTING_RATE = 28 // 30 per second while the visitor is working in a window
const TYPING_PAUSE = 400 // stands still while the visitor types, so keys always respond first

// When the device cannot keep up, resolution and particle count drop in two steps.
// If that is not enough the picture stays still: the portfolio always comes first.
// Battery savers that halve the frame rate end up here too, which suits them.
const SAMPLE_FRAMES = 60
const SLOW_FRAME = 24
const QUALITY_STEP = 0.7
const LOWEST_QUALITY = 0.5

export interface NeuralFlow {
  setColor: (color: string) => void
  stop: () => void
}

/** A soft dot, drawn once and then copied. Much cheaper than a shadow on every frame. */
function createGlow(color: string) {
  const glow = document.createElement('canvas')
  glow.width = glow.height = GLOW_SIZE
  const context = glow.getContext('2d')
  if (!context) return null
  const half = GLOW_SIZE / 2
  const gradient = context.createRadialGradient(half, half, 0, half, half, half)
  gradient.addColorStop(0, '#fff')
  gradient.addColorStop(0.18, color)
  gradient.addColorStop(1, 'transparent')
  context.fillStyle = gradient
  context.fillRect(0, 0, GLOW_SIZE, GLOW_SIZE)
  return glow
}

/**
 * A nearly solid oval with a soft edge, used to clear the picture behind text.
 * Drawn once at its final size: stretching a small one on every frame is far slower.
 */
function createEraser(width: number, height: number) {
  const eraser = document.createElement('canvas')
  eraser.width = width
  eraser.height = height
  const context = eraser.getContext('2d')
  if (!context) return null
  context.scale(width / 2, height / 2)
  const gradient = context.createRadialGradient(1, 1, 0.7, 1, 1, 1)
  gradient.addColorStop(0, 'rgb(0 0 0 / 0.94)')
  gradient.addColorStop(1, 'transparent')
  context.fillStyle = gradient
  context.fillRect(0, 0, 2, 2)
  return eraser
}

/** Where an eraser goes, in the canvas's own pixels. */
interface QuietZone {
  eraser: HTMLCanvasElement
  x: number
  y: number
}

/**
 * Runs NEURAL FLOW on a canvas, outside React: nothing here ever causes a render.
 * `desktop` is the element holding the windows, watched to rest or pause behind them.
 * Elements in it marked `data-quiet` hold text that sits directly on the background.
 * Returns null when the browser has no canvas, leaving the plain background.
 */
export function startNeuralFlow(
  canvas: HTMLCanvasElement,
  desktop: HTMLElement,
  { animated, color }: { animated: boolean; color: string },
): NeuralFlow | null {
  const context = canvas.getContext('2d')
  if (!context) return null

  let network: Network | null = null
  let glow = createGlow(color)
  let quietZones: QuietZone[] = []
  let mobile = isMobile()
  let pointer: Point | null = null
  let frame = 0
  let lastTime = 0
  let lastKey = -TYPING_PAUSE
  let sampled = 0
  let sampledTime = 0
  let moving = animated
  let windowInFront = false
  let hidden = false
  let strength = 1
  let quality = 1
  let ratio = 1 // canvas pixels per page pixel
  const levels: number[][] = Array.from({ length: LINE_LEVELS }, () => [])

  /** Dimmer towards the middle, where text sits directly on the background. */
  const visibility = (x: number, y: number) => {
    const dx = (x / network!.width - 0.5) / 0.45
    const dy = (y / network!.height - 0.5) / 0.5
    return 0.3 + 0.7 * Math.min(1, dx * dx + dy * dy)
  }

  const drawGlow = (x: number, y: number, size: number, alpha: number) => {
    if (!glow) return
    context.globalAlpha = alpha
    context.drawImage(glow, x - size / 2, y - size / 2, size, size)
  }

  const draw = () => {
    const { width, height, particles, links, pulses, flash } = network!
    const flashLight = flash ? Math.sin(Math.PI * Math.min(1, flash.age / FLASH_SECONDS)) : 0
    context.clearRect(0, 0, width, height)
    context.strokeStyle = context.fillStyle = color
    context.lineWidth = 0.8

    for (const level of levels) level.length = 0
    for (let i = 0; i < links.length; i += 3) {
      const a = particles[links[i]]
      const b = particles[links[i + 1]]
      let light = links[i + 2] * visibility((a.x + b.x) / 2, (a.y + b.y) / 2)
      if (flash && (links[i] === flash.particle || links[i + 1] === flash.particle)) {
        light += 0.5 * flashLight
      }
      const level = Math.min(LINE_LEVELS - 1, Math.floor(light * LINE_LEVELS))
      levels[level].push(a.x, a.y, b.x, b.y)
    }
    levels.forEach((level, index) => {
      if (level.length === 0) return
      context.globalAlpha = (0.42 * strength * (index + 0.6)) / LINE_LEVELS
      context.beginPath()
      for (let i = 0; i < level.length; i += 4) {
        context.moveTo(level[i], level[i + 1])
        context.lineTo(level[i + 2], level[i + 3])
      }
      context.stroke()
    })

    for (const { x, y, size } of particles) {
      context.globalAlpha = 0.75 * strength * visibility(x, y)
      context.beginPath()
      context.arc(x, y, size, 0, Math.PI * 2)
      context.fill()
    }

    if (pointer) {
      context.beginPath()
      for (const { x, y } of particles) {
        if (Math.hypot(x - pointer.x, y - pointer.y) < POINTER_DISTANCE * 0.8) {
          context.moveTo(pointer.x, pointer.y)
          context.lineTo(x, y)
        }
      }
      context.globalAlpha = 0.16 * strength * visibility(pointer.x, pointer.y)
      context.stroke()
    }

    for (const { from, to, progress } of pulses) {
      const x = particles[from].x + (particles[to].x - particles[from].x) * progress
      const y = particles[from].y + (particles[to].y - particles[from].y) * progress
      drawGlow(x, y, 11, 0.8 * strength * visibility(x, y))
    }
    if (flash) {
      const { x, y } = particles[flash.particle]
      drawGlow(x, y, 26 + 20 * flashLight, 0.75 * flashLight * strength * visibility(x, y))
    }

    // Text keeps its contrast whatever passes behind it
    context.globalCompositeOperation = 'destination-out'
    context.globalAlpha = 1
    context.setTransform(1, 0, 0, 1, 0, 0)
    for (const { eraser, x, y } of quietZones) context.drawImage(eraser, x, y)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.globalCompositeOperation = 'source-over'
  }

  const schedule = () => {
    // Windows can change before the canvas first knows its size
    if (frame === 0 && network && moving && !hidden) frame = requestAnimationFrame(tick)
  }

  const setResolution = (width: number, height: number) => {
    const affordable = Math.sqrt(MAX_PIXELS / (width * height))
    ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO, affordable) * quality
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  const findQuietZones = () => {
    const previous = quietZones
    quietZones = []
    for (const element of desktop.querySelectorAll('[data-quiet]')) {
      const text = element.getBoundingClientRect()
      if (text.width === 0) continue
      // Twice the text's size, the oval's solid part reaches the corners
      const width = Math.ceil(text.width * 2 * ratio)
      const height = Math.ceil(text.height * 2 * ratio)
      // Scrolling moves the text but keeps its size, and so its eraser
      const same = previous.find(({ eraser }) => eraser.width === width && eraser.height === height)
      const eraser = same?.eraser ?? createEraser(width, height)
      if (!eraser) continue
      quietZones.push({
        eraser,
        x: Math.round((text.x - text.width / 2) * ratio),
        y: Math.round((text.y - text.height / 2) * ratio),
      })
    }
    if (!moving && network) draw()
  }

  /** Lowers the quality on a device that cannot keep up, then gives up on motion. */
  const adapt = (elapsed: number) => {
    sampledTime += elapsed
    if (++sampled < SAMPLE_FRAMES) return
    const average = sampledTime / sampled
    sampled = sampledTime = 0
    if (average <= SLOW_FRAME) return
    if (quality > LOWEST_QUALITY) {
      quality *= QUALITY_STEP
      setResolution(network!.width, network!.height)
      findQuietZones()
      removeParticles(network!, Math.round(network!.particles.length * QUALITY_STEP))
    } else {
      moving = false
      pointer = null
      network!.pulses.length = 0
      network!.flash = null
    }
  }

  const tick = (time: number) => {
    frame = 0
    const elapsed = time - lastTime
    const typing = windowInFront && performance.now() - lastKey < TYPING_PAUSE
    if (!typing && elapsed >= (windowInFront ? RESTING_RATE : FULL_RATE)) {
      lastTime = time
      // After a pause, or in a returning tab, the gap says nothing about speed
      if (!windowInFront && elapsed < 250) adapt(elapsed)
      const target = windowInFront ? 0.55 : 1
      strength += (target - strength) * Math.min(1, elapsed / 400)
      if (moving) stepNetwork(network!, Math.min(elapsed, 50) / 1000, pointer)
      draw()
    }
    schedule()
  }

  const pause = () => {
    cancelAnimationFrame(frame)
    frame = 0
  }


  /** A maximized window, or any window on mobile, hides the whole background. */
  const watchWindows = () => {
    findQuietZones()
    windowInFront = desktop.querySelector('[data-window][data-active="true"]') !== null
    hidden = mobile
      ? windowInFront
      : desktop.querySelector('[data-window][data-maximized="true"]:not([hidden])') !== null
    if (hidden) pause()
    else schedule()
  }

  const fitToScreen = () => {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (width === 0 || height === 0) return
    const wasMobile = mobile
    mobile = isMobile()
    setResolution(width, height)

    const count = Math.round(particleCount(width, height, mobile) * quality)
    // A phone's address bar changes the height constantly: only a real change starts over
    const similar =
      network !== null &&
      wasMobile === mobile &&
      Math.abs(width * height - network.width * network.height) < 0.3 * width * height
    if (similar) resizeNetwork(network!, width, height)
    else network = createNetwork(width, height, count)
    watchWindows()
    draw()
  }

  const noteKey = () => {
    lastKey = performance.now()
  }
  const followPointer = (event: PointerEvent) => {
    pointer = { x: event.clientX, y: event.clientY }
  }
  const forgetPointer = () => {
    pointer = null
  }
  const releasePointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') pointer = null // a lifted finger is no longer there
  }
  const press = (event: PointerEvent) => {
    followPointer(event)
    // Only the open desktop answers: a click in an application is not for the background
    if (moving && network && !(event.target as Element).closest?.('[data-window], dialog, button, a')) {
      fireNear(network, { x: event.clientX, y: event.clientY })
    }
  }

  const listeners = new AbortController()
  const windowsObserver = new MutationObserver(watchWindows)
  const sizeObserver = new ResizeObserver(fitToScreen)
  sizeObserver.observe(canvas) // also reports the first size
  windowsObserver.observe(desktop, {
    subtree: true,
    childList: true,
    attributeFilter: ['data-active', 'data-maximized', 'hidden'],
  })
  const options = { passive: true, signal: listeners.signal }
  // The text scrolls on very small screens. Scrolling does not bubble, so it is captured.
  desktop.addEventListener('scroll', findQuietZones, { ...options, capture: true })
  if (animated) {
    window.addEventListener('keydown', noteKey, options)
    window.addEventListener('pointermove', followPointer, options)
    window.addEventListener('pointerdown', press, options)
    window.addEventListener('pointerup', releasePointer, options)
    window.addEventListener('pointercancel', forgetPointer, options)
    document.documentElement.addEventListener('pointerleave', forgetPointer, options)
  }

  return {
    setColor(next) {
      if (next === color) return
      color = next
      glow = createGlow(color)
      if (network) draw()
    },
    stop() {
      pause()
      moving = false
      listeners.abort()
      windowsObserver.disconnect()
      sizeObserver.disconnect()
    },
  }
}
