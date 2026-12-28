import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { startVite } from './helpers.mjs'

let stop
let desktop
let geometry
let shortcuts

before(async () => {
  const server = await startVite()
  stop = server.stop
  desktop = await server.vite.ssrLoadModule('/src/store/slices/desktopSlice.ts')
  shortcuts = await server.vite.ssrLoadModule('/src/components/desktop/shortcuts.ts')
  geometry = await server.vite.ssrLoadModule('/src/components/windows/geometry.ts')
})

after(() => stop())

/** Applies [actionName, payload] pairs to a new desktop. */
function run(...steps) {
  return steps.reduce(
    (state, [name, payload]) => desktop.default(state, desktop[name](payload)),
    desktop.default(undefined, { type: 'init' }),
  )
}

const summary = (state) => [state.activeWindowId, state.openWindowIds, state.minimizedWindowIds]

test('opening stacks windows and never duplicates one', () => {
  const state = run(['openWindow', 'a'], ['openWindow', 'b'], ['openWindow', 'a'])
  assert.deepEqual(summary(state), ['a', ['b', 'a'], []])
})

test('focusing moves a window to the front; unknown ids are ignored', () => {
  const open = [['openWindow', 'a'], ['openWindow', 'b'], ['openWindow', 'c']]
  assert.deepEqual(summary(run(...open, ['focusWindow', 'a'])), ['a', ['b', 'c', 'a'], []])
  assert.deepEqual(summary(run(...open, ['focusWindow', 'x'])), ['c', ['a', 'b', 'c'], []])
})

test('closing activates the next visible window, skipping minimized ones', () => {
  const state = run(
    ['openWindow', 'a'],
    ['openWindow', 'b'],
    ['openWindow', 'c'],
    ['minimizeWindow', 'b'],
    ['closeWindow', 'c'],
  )
  assert.deepEqual(summary(state), ['a', ['a', 'b'], ['b']])
})

test('closing an inactive window leaves the active one alone', () => {
  const state = run(['openWindow', 'a'], ['openWindow', 'b'], ['closeWindow', 'a'])
  assert.deepEqual(summary(state), ['b', ['b'], []])
})

test('minimizing hides a window and opening it again restores it in front', () => {
  const minimized = [['openWindow', 'a'], ['openWindow', 'b'], ['minimizeWindow', 'b']]
  assert.deepEqual(summary(run(...minimized)), ['a', ['a', 'b'], ['b']])
  assert.deepEqual(summary(run(...minimized, ['openWindow', 'b'])), ['b', ['a', 'b'], []])
})

test('minimizing everything leaves no active window', () => {
  const state = run(['openWindow', 'a'], ['openWindow', 'b'], ['minimizeAllWindows'])
  assert.deepEqual(summary(state), [null, ['a', 'b'], ['a', 'b']])
})

test('switching visits every open window, restoring minimized ones', () => {
  const steps = [['openWindow', 'a'], ['openWindow', 'b'], ['openWindow', 'c'], ['minimizeWindow', 'b']]
  const visited = []
  for (let i = 0; i < 3; i += 1) {
    steps.push(['focusNextWindow'])
    visited.push(run(...steps).activeWindowId)
  }
  assert.deepEqual(visited, ['a', 'b', 'c'])
  assert.deepEqual(run(...steps).minimizedWindowIds, [])
})

test('switching works from an empty desktop and does nothing without another window', () => {
  assert.equal(run(['openWindow', 'a'], ['minimizeAllWindows'], ['focusNextWindow']).activeWindowId, 'a')
  assert.deepEqual(summary(run(['openWindow', 'a'], ['focusNextWindow'])), ['a', ['a'], []])
  assert.deepEqual(summary(run(['focusNextWindow'])), [null, [], []])
})

test('the window shortcut accepts the apostrophe and backtick keys, and nothing else', () => {
  const press = (changes) =>
    shortcuts.isNextWindowShortcut({
      ctrlKey: true,
      shiftKey: false,
      altKey: false,
      metaKey: false,
      key: '',
      code: '',
      ...changes,
    })
  assert.ok(press({ code: 'Quote', key: "'" }))
  assert.ok(press({ code: 'Backquote', key: '`' }))
  assert.ok(press({ code: 'Quote', key: 'Dead' }))
  assert.ok(press({ code: 'Backslash', key: '`' }))
  assert.ok(!press({ code: 'Digit4', key: "'" }))
  assert.ok(!press({ code: 'KeyA', key: 'a' }))
  assert.ok(!press({ code: 'Quote', key: "'", ctrlKey: false }))
  assert.ok(!press({ code: 'Quote', key: '"', shiftKey: true }))
  assert.ok(!press({ code: 'Quote', key: "'", altKey: true }))
})

const workspace = { width: 1000, height: 600 }
const start = { x: 100, y: 100, width: 400, height: 300 }

test('moved windows stay inside the workspace', () => {
  assert.deepEqual(geometry.fit({ ...start, x: -50, y: -50 }, workspace), { ...start, x: 0, y: 0 })
  assert.deepEqual(geometry.fit({ ...start, x: 5000, y: 5000 }, workspace), { ...start, x: 600, y: 300 })
})

test('new windows grow with the screen, up to a readable limit', () => {
  const size = (width, height) => {
    const { width: w, height: h } = geometry.initialGeometry({ width, height }, 1)
    return [w, h]
  }
  assert.deepEqual(size(1342, 627), [800, 520])
  assert.deepEqual(size(1896, 939), [1024, 620])
  assert.deepEqual(size(3816, 2030), [1040, 700])
})

test('windows shrink to a workspace smaller than they are', () => {
  for (let index = 0; index < 12; index += 1) {
    assert.deepEqual(geometry.initialGeometry({ width: 300, height: 150 }, index), {
      x: 0,
      y: 0,
      width: 300,
      height: 150,
    })
  }
})

test('resizing keeps opposite edges fixed and respects limits', () => {
  const { resize, MIN_WIDTH, MIN_HEIGHT } = geometry
  assert.deepEqual(resize(start, 'se', 50, 60, workspace), { ...start, width: 450, height: 360 })
  assert.deepEqual(resize(start, 'w', -50, 99, workspace), { ...start, x: 50, width: 450 })
  assert.deepEqual(resize(start, 'se', -900, -900, workspace), { ...start, width: MIN_WIDTH, height: MIN_HEIGHT })
  assert.deepEqual(resize(start, 'sw', 900, 900, workspace), { x: 180, y: 100, width: MIN_WIDTH, height: 500 })
  assert.deepEqual(resize(start, 'w', -900, 0, workspace), { ...start, x: 0, width: 500 })
})
