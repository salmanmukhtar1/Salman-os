import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { startVite } from './helpers.mjs'

let stop
let find

before(async () => {
  const server = await startVite()
  stop = server.stop
  const { findCommands } = await server.vite.ssrLoadModule('/src/components/desktop/paletteCommands.ts')
  const { repositories } = await server.vite.ssrLoadModule('/src/features/projects/repositories.ts')
  find = (query, context) =>
    findCommands(query, { projects: repositories, theme: 'cyan', hasVisibleWindow: false, hasOtherWindow: false, ...context }).map(
      (command) => command.label,
    )
})

after(() => stop())

const applications = ['PROFILE.EXE', 'PROJECTS.EXE', 'INSPECT.EXE', 'REGISTRATION.EXE', 'TERMINAL.EXE', 'SYSTEM.SETTINGS']

test('an empty search lists applications, and "Show desktop" only when it would do something', () => {
  assert.deepEqual(find(''), applications)
  assert.deepEqual(find('  ', { hasVisibleWindow: true }), [...applications, 'Show desktop'])
})

test('"Next window" appears only when another window is open', () => {
  assert.deepEqual(find('next window'), [])
  assert.deepEqual(find('next window', { hasOtherWindow: true }), ['Next window'])
})

test('search covers applications, repositories and themes', () => {
  assert.deepEqual(find('term'), ['TERMINAL.EXE'])
  assert.deepEqual(find('repository'), ['React', 'JavaScript', 'Typescript', 'CSS', 'HTML', 'Tailwindcss'])
  assert.deepEqual(find('CSS'), ['CSS', 'Tailwindcss'])
  assert.deepEqual(find('emerald theme'), ['Use emerald theme'])
  assert.deepEqual(find('zzz'), [])
})

test('the current theme is not offered again', () => {
  assert.deepEqual(find('theme', { theme: 'amber' }), ['Use cyan theme', 'Use emerald theme'])
})
