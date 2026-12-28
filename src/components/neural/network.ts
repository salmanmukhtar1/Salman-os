/**
 * The NEURAL FLOW simulation: particles that drift, link to their neighbours and
 * pass signals along the links. Pure state and arithmetic, with no drawing and no
 * browser APIs. Distances are CSS pixels and times are seconds.
 */

/** Particles closer than this are linked. */
export const LINK_DISTANCE = 135
export const POINTER_DISTANCE = 170
export const FLASH_SECONDS = 1.1

const MARGIN = 40 // particles turn back just outside the screen, so links never pop
const MAX_PULSES = 6
const MAX_HOPS = 4

export interface Particle {
  x: number
  y: number
  /** Constant drift. */
  vx: number
  vy: number
  /** Extra velocity from the pointer, which fades away. */
  pushX: number
  pushY: number
  size: number
}

/** A signal travelling from one particle to another. */
export interface Pulse {
  from: number
  to: number
  progress: number
  hops: number
}

export interface Point {
  x: number
  y: number
}

export interface Network {
  width: number
  height: number
  particles: Particle[]
  /** Flat [a, b, closeness] triples, rebuilt in place every step. */
  links: number[]
  pulses: Pulse[]
  flash: { particle: number; age: number } | null
  nextPulse: number
  nextFlash: number
  random: () => number
}

/** Fewer particles per area on mobile, and a ceiling for very large screens. */
export function particleCount(width: number, height: number, mobile: boolean) {
  const areaEach = mobile ? 14_000 : 10_500
  return Math.round(Math.min(mobile ? 32 : 130, Math.max(14, (width * height) / areaEach)))
}

export function createNetwork(
  width: number,
  height: number,
  count: number,
  random: () => number = Math.random,
): Network {
  const network: Network = {
    width,
    height,
    particles: Array.from({ length: count }, () => {
      const angle = random() * Math.PI * 2
      const depth = random() // nearer particles are larger and faster
      const speed = 5 + depth * 9
      return {
        x: random() * width,
        y: random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        pushX: 0,
        pushY: 0,
        size: 0.7 + depth * 1.1,
      }
    }),
    links: [],
    pulses: [],
    flash: null,
    nextPulse: 0.8,
    nextFlash: 3,
    random,
  }
  updateLinks(network)
  return network
}

/** Keeps the arrangement when the screen changes size, for example on rotation. */
export function resizeNetwork(network: Network, width: number, height: number) {
  for (const particle of network.particles) {
    particle.x *= width / network.width
    particle.y *= height / network.height
  }
  network.width = width
  network.height = height
  updateLinks(network)
}

export function removeParticles(network: Network, count: number) {
  network.particles.length = Math.min(network.particles.length, count)
  network.pulses.length = 0
  network.flash = null
  updateLinks(network)
}

function updateLinks({ particles, links }: Network) {
  links.length = 0
  for (let a = 0; a < particles.length; a++) {
    for (let b = a + 1; b < particles.length; b++) {
      const dx = particles[a].x - particles[b].x
      const dy = particles[a].y - particles[b].y
      const squared = dx * dx + dy * dy
      if (squared < LINK_DISTANCE * LINK_DISTANCE) {
        links.push(a, b, 1 - Math.sqrt(squared) / LINK_DISTANCE)
      }
    }
  }
}

function neighbours({ links }: Network, particle: number) {
  const found: number[] = []
  for (let i = 0; i < links.length; i += 3) {
    if (links[i] === particle) found.push(links[i + 1])
    else if (links[i + 1] === particle) found.push(links[i])
  }
  return found
}

/** A particle lights up and sends a signal to a few of its neighbours. */
function fire(network: Network, particle: number) {
  network.flash = { particle, age: 0 }
  for (const to of neighbours(network, particle).slice(0, 3)) {
    if (network.pulses.length < MAX_PULSES) {
      network.pulses.push({ from: particle, to, progress: 0, hops: 1 })
    }
  }
}

/** Fires the particle nearest to a click or tap. Never interrupts a flash, so none repeat fast. */
export function fireNear(network: Network, point: Point) {
  if (network.flash) return
  let nearest = -1
  let best = POINTER_DISTANCE * POINTER_DISTANCE
  network.particles.forEach(({ x, y }, index) => {
    const squared = (x - point.x) ** 2 + (y - point.y) ** 2
    if (squared < best) {
      best = squared
      nearest = index
    }
  })
  if (nearest >= 0) fire(network, nearest)
}

function movePulses(network: Network, seconds: number) {
  const { pulses, random } = network
  for (let i = pulses.length - 1; i >= 0; i--) {
    const pulse = pulses[i]
    pulse.progress += seconds / 0.9
    if (pulse.progress < 1) continue
    const onward = neighbours(network, pulse.to).filter((id) => id !== pulse.from)
    if (pulse.hops >= MAX_HOPS || onward.length === 0) {
      pulses.splice(i, 1)
      continue
    }
    pulse.from = pulse.to
    pulse.to = onward[Math.floor(random() * onward.length)]
    pulse.progress = 0
    pulse.hops++
  }
}

export function stepNetwork(network: Network, seconds: number, pointer: Point | null) {
  const { width, height, particles, random } = network
  const fade = Math.exp(-1.6 * seconds)

  for (const particle of particles) {
    if (pointer) {
      const dx = pointer.x - particle.x
      const dy = pointer.y - particle.y
      const distance = Math.hypot(dx, dy)
      // Drawn gently closer, but never onto the pointer itself
      if (distance < POINTER_DISTANCE && distance > 45) {
        const pull = (34 * (1 - distance / POINTER_DISTANCE) * seconds) / distance
        particle.pushX += dx * pull
        particle.pushY += dy * pull
      }
    }
    particle.pushX *= fade
    particle.pushY *= fade
    particle.x += (particle.vx + particle.pushX) * seconds
    particle.y += (particle.vy + particle.pushY) * seconds
    if (particle.x < -MARGIN) particle.vx = Math.abs(particle.vx)
    else if (particle.x > width + MARGIN) particle.vx = -Math.abs(particle.vx)
    if (particle.y < -MARGIN) particle.vy = Math.abs(particle.vy)
    else if (particle.y > height + MARGIN) particle.vy = -Math.abs(particle.vy)
  }

  updateLinks(network)
  movePulses(network, seconds)

  network.nextPulse -= seconds
  if (network.nextPulse <= 0) {
    network.nextPulse = 1 + random() * 1.6
    if (network.links.length > 0 && network.pulses.length < MAX_PULSES) {
      const link = Math.floor((random() * network.links.length) / 3) * 3
      network.pulses.push({
        from: network.links[link],
        to: network.links[link + 1],
        progress: 0,
        hops: 0,
      })
    }
  }

  if (network.flash && (network.flash.age += seconds) >= FLASH_SECONDS) network.flash = null
  network.nextFlash -= seconds
  if (network.nextFlash <= 0) {
    network.nextFlash = 5 + random() * 5
    if (!network.flash) fire(network, Math.floor(random() * particles.length))
  }
}
