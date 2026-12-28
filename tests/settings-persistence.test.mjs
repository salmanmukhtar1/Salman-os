// Runs the real store through Vite, with Node's built-in test runner.
import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { startVite } from './helpers.mjs'

const KEY = 'salman-os:settings:v1'
const defaults = { theme: 'cyan', motionPreference: 'system', contrastPreference: 'system' }

let vite
let stop
let items
let writes

function setStorage(storage) {
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true })
}

/** Loads a new copy of the store, as a page refresh does. */
async function startApp() {
  vite.moduleGraph.invalidateAll()
  const { store } = await vite.ssrLoadModule('/src/store/index.ts')
  const settings = await vite.ssrLoadModule('/src/store/slices/settingsSlice.ts')
  const desktop = await vite.ssrLoadModule('/src/store/slices/desktopSlice.ts')
  return { store, ...settings, ...desktop, preferences: () => store.getState().settings.preferences }
}

before(async () => {
  ;({ vite, stop } = await startVite())
})

after(() => stop())

beforeEach(() => {
  items = new Map()
  writes = 0
  setStorage({
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => {
      writes += 1
      items.set(key, value)
    },
  })
})

test('uses defaults when nothing is stored', async () => {
  const app = await startApp()
  assert.deepEqual(app.preferences(), defaults)
  assert.equal(writes, 0)
})

for (const [name, values] of Object.entries({
  theme: ['amber', 'emerald', 'cyan'],
  motionPreference: ['reduce', 'full', 'system'],
  contrastPreference: ['high', 'system'],
})) {
  for (const value of values) {
    test(`${name}=${value} is saved and restored after a refresh`, async () => {
      const app = await startApp()
      app.store.dispatch(app.setPreferences({ [name]: value }))
      const expected = { ...defaults, [name]: value }
      assert.deepEqual(JSON.parse(items.get(KEY)), expected)
      assert.deepEqual((await startApp()).preferences(), expected)
    })
  }
}

test('resetting saves the defaults', async () => {
  const app = await startApp()
  app.store.dispatch(app.setPreferences({ theme: 'amber', contrastPreference: 'high' }))
  app.store.dispatch(app.resetPreferences())
  assert.deepEqual((await startApp()).preferences(), defaults)
})

test('unrelated state changes do not write to storage', async () => {
  const app = await startApp()
  app.store.dispatch(app.setCommandPaletteOpen(true))
  assert.equal(writes, 0)
})

for (const raw of ['', '{broken', 'null', '42', '"amber"', '[]', '{}', '{"theme":"pink","motionPreference":7}']) {
  test(`corrupt data falls back to defaults: ${raw || '(empty)'}`, async () => {
    items.set(KEY, raw)
    assert.deepEqual((await startApp()).preferences(), defaults)
  })
}

test('valid values survive beside invalid and unknown ones', async () => {
  items.set(KEY, '{"theme":"emerald","motionPreference":"fast","extra":true}')
  assert.deepEqual((await startApp()).preferences(), { ...defaults, theme: 'emerald' })
})

test('blocked storage does not stop the app or preference changes', async () => {
  const blocked = () => {
    throw new Error('blocked')
  }
  setStorage({ getItem: blocked, setItem: blocked })
  const app = await startApp()
  app.store.dispatch(app.setPreferences({ theme: 'amber' }))
  assert.equal(app.preferences().theme, 'amber')
})
