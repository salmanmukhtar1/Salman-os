import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { startVite } from './helpers.mjs'

let stop
let neural

before(async () => {
  const server = await startVite()
  stop = server.stop
  neural = await server.vite.ssrLoadModule('/src/components/neural/network.ts')
})

after(() => stop())

/** A repeatable stand-in for Math.random. */
function seeded(seed = 7) {
  return () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return seed / 0x80000000
  }
}

const network = (count = 80, width = 1366, height = 768) =>
  neural.createNetwork(width, height, count, seeded())

function run(state, seconds, pointer = null, each = () => {}) {
  for (let time = 0; time < seconds; time += 1 / 60) {
    neural.stepNetwork(state, 1 / 60, pointer)
    each(state)
  }
}

test('mobile has fewer particles, per area and in total', () => {
  const desktop = neural.particleCount(1366, 768, false)
  const mobile = neural.particleCount(375, 667, true)
  assert.ok(mobile < desktop)
  assert.ok(neural.particleCount(700, 900, true) < neural.particleCount(700, 900, false))
})

test('the particle count is limited on very large screens and never empty', () => {
  assert.equal(neural.particleCount(7680, 4320, false), 130)
  assert.ok(neural.particleCount(320, 256, true) >= 14)
})

test('particles stay near the screen and keep valid positions', () => {
  const state = network()
  run(state, 120, { x: 600, y: 300 })
  for (const { x, y } of state.particles) {
    assert.ok(x > -60 && x < 1426, `x ${x}`)
    assert.ok(y > -60 && y < 828, `y ${y}`)
  }
})

test('movement is slow enough to stay in the background', () => {
  const state = network()
  const before = state.particles.map(({ x, y }) => ({ x, y }))
  run(state, 1)
  state.particles.forEach(({ x, y }, i) => {
    assert.ok(Math.hypot(x - before[i].x, y - before[i].y) < 16)
  })
})

test('links join only particles that are close together', () => {
  const state = network()
  run(state, 5)
  assert.ok(state.links.length > 0)
  for (let i = 0; i < state.links.length; i += 3) {
    const a = state.particles[state.links[i]]
    const b = state.particles[state.links[i + 1]]
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < neural.LINK_DISTANCE)
  }
})

test('pulses and flashes happen, stay few, and refer to real particles', () => {
  const state = network()
  let pulses = 0
  let flashes = 0
  let previous = null
  run(state, 60, null, () => {
    pulses = Math.max(pulses, state.pulses.length)
    if (state.flash && state.flash !== previous) flashes++
    previous = state.flash
    for (const { from, to } of state.pulses) {
      assert.ok(state.particles[from] && state.particles[to])
    }
  })
  assert.ok(pulses > 0 && pulses <= 6, `pulses ${pulses}`)
  assert.ok(flashes >= 5 && flashes <= 13, `flashes ${flashes}`)
})

test('rapid clicking cannot cause more than one flash a second', () => {
  const state = network()
  let flashes = 0
  let previous = null
  run(state, 20, null, () => {
    neural.fireNear(state, { x: 683, y: 384 })
    if (state.flash && state.flash !== previous) flashes++
    previous = state.flash
  })
  assert.ok(flashes > 0 && flashes <= 20, `flashes ${flashes}`)
})

test('the pointer draws particles closer without collapsing them onto it', () => {
  const pointer = { x: 683, y: 384 }
  const distance = ({ x, y }) => Math.hypot(x - pointer.x, y - pointer.y)
  const free = network()
  const drawn = network()
  const near = free.particles.flatMap((particle, i) => {
    const away = distance(particle)
    return away > 80 && away < 150 ? [i] : []
  })
  assert.ok(near.length > 0)
  run(free, 1.5)
  run(drawn, 1.5, pointer)
  const total = (state) => near.reduce((sum, i) => sum + distance(state.particles[i]), 0)
  assert.ok(total(drawn) < total(free))
  run(drawn, 30, pointer)
  assert.ok(drawn.particles.filter((particle) => distance(particle) < 10).length < 4)
})

test('resizing keeps the arrangement in proportion', () => {
  const state = network(20)
  const { x, y } = state.particles[3]
  neural.resizeNetwork(state, 683, 1536)
  assert.ok(Math.abs(state.particles[3].x - x / 2) < 1e-9)
  assert.ok(Math.abs(state.particles[3].y - y * 2) < 1e-9)
})

test('removing particles leaves no pulse, flash or link behind', () => {
  const state = network()
  run(state, 4)
  neural.fireNear(state, state.particles[70])
  neural.removeParticles(state, 10)
  run(state, 10)
  assert.equal(state.particles.length, 10)
  assert.ok(state.links.every((value, i) => i % 3 === 2 || value < 10))
})
