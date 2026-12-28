import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import { startVite } from './helpers.mjs'

const KEY = 'salman-os:student_reg_form:v1'
const inventory = ['React', 'JavaScript', 'Typescript', 'CSS', 'HTML', 'Tailwindcss']

let stop
let load
let items

before(async () => {
  const server = await startVite()
  stop = server.stop
  load = (path) => server.vite.ssrLoadModule(path)
})

after(() => stop())

beforeEach(() => {
  items = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => items.get(key) ?? null,
      setItem: (key, value) => items.set(key, value),
      removeItem: (key) => items.delete(key),
    },
  })
})

// --- Repository inventory

test('the inventory holds exactly the six confirmed repositories and no invented facts', async () => {
  const { repositories } = await load('/src/features/projects/repositories.ts')
  assert.deepEqual(
    repositories,
    inventory.map((name) => ({
      id: name.toLowerCase(),
      name,
      description: '',
      repositoryUrl: `https://github.com/salmanmukhtar1/${name}`,
      technologies: [],
      verificationStatus: 'confirmed',
    })),
  )
})

async function renderProjects(state) {
  const { ProjectsApp } = await load('/src/features/projects/ProjectsApp.tsx')
  const projects = { projects: [], selectedProjectId: null, loading: false, error: null, ...state }
  const store = configureStore({ reducer: { projects: () => projects } })
  const router = createElement(MemoryRouter, null, createElement(ProjectsApp))
  return renderToStaticMarkup(createElement(Provider, { store }, router))
}

test('PROJECTS.EXE has empty, loading and error states', async () => {
  assert.match(await renderProjects({}), /No repositories in the inventory/)
  assert.match(await renderProjects({ loading: true }), /Loading repositories/)
  const failed = await renderProjects({ error: 'Example <b>failure</b>' })
  assert.match(failed, /role="alert"/)
  assert.match(failed, /Example &lt;b&gt;failure/)
})

// --- Terminal

async function run(input, theme = 'cyan') {
  const { runCommand } = await load('/src/features/terminal/commands.ts')
  const { repositories } = await load('/src/features/projects/repositories.ts')
  return runCommand(input, { projects: repositories, theme })
}

test('help lists exactly the approved commands', async () => {
  const { text } = await run('help')
  assert.deepEqual(
    text.split('\n').slice(1).map((line) => line.trim().split(/\s+/)[0]),
    ['help', 'whoami', 'ls', 'skills', 'repos', 'contact', 'theme', 'clear'],
  )
})

test('information commands match project data', async () => {
  assert.equal((await run('whoami')).text, 'Salman Mukhtar, Computer Scientist')
  assert.equal(
    (await run('ls')).text,
    'PROFILE.EXE\nPROJECTS.EXE\nINSPECT.EXE\nREGISTRATION.EXE\nTERMINAL.EXE\nSYSTEM.SETTINGS',
  )
  assert.match((await run('skills')).text, /React, Redux, TypeScript/)
  assert.equal((await run('contact')).text, 'GitHub: https://github.com/salmanmukhtar1')
  const lines = (await run('repos')).text.split('\n').map((line) => line.split(/\s+/))
  assert.deepEqual(lines, inventory.map((name) => [name, `https://github.com/salmanmukhtar1/${name}`]))
  assert.deepEqual(await run('clear'), { type: 'clear' })
})

test('theme shows, changes and rejects', async () => {
  assert.match((await run('theme', 'amber')).text, /Current theme: amber/)
  assert.equal((await run('THEME Emerald')).theme, 'emerald')
  assert.equal((await run('theme pink')).type, 'error')
})

test('unknown input returns the exact message and is never executed', async () => {
  const message = 'Command not found. Type "help" for available commands.'
  for (const input of ['foo', 'rm -rf /', 'constructor', '__proto__', 'toString', 'alert(1)', '<img src=x onerror=alert(1)>', 'help;ls', '$(whoami)']) {
    assert.deepEqual(await run(input), { type: 'error', text: message }, input)
  }
})

test('extra arguments explain the correct usage', async () => {
  assert.equal((await run('ls -la')).text, 'Too many arguments. Usage: ls')
  assert.equal((await run('theme amber now')).text, 'Too many arguments. Usage: theme [name]')
})

// --- Registration

const valid = { fullName: 'Test Person', email: 'test@example.com', phone: '+1 (555) 010-0000' }

test('validation accepts realistic values and explains each problem', async () => {
  const { validate } = await load('/src/features/registration/validation.ts')
  const fields = (changes) => Object.keys(validate({ ...valid, ...changes }))
  for (const changes of [{}, { fullName: "Zoë O'Neil-Smith" }, { fullName: '李雷' }, { email: 'a.b+c@mail.example.co' }, { phone: '0201234567' }]) {
    assert.deepEqual(fields(changes), [], JSON.stringify(changes))
  }
  for (const fullName of ['', 'A', '1234', 'x'.repeat(101)]) assert.deepEqual(fields({ fullName }), ['fullName'])
  for (const email of ['', 'test', 'test@', 'test@example', 'a b@example.com', 'a@b@c.com', 'a@b..com', `${'x'.repeat(250)}@a.co`]) {
    assert.deepEqual(fields({ email }), ['email'], email)
  }
  for (const phone of ['', '123456', '1'.repeat(16), '555-CALL-NOW', '1+5550100000']) assert.deepEqual(fields({ phone }), ['phone'], phone)
})

test('records are saved in the approved shape with unique ids and ISO dates', async () => {
  const storage = await load('/src/features/registration/registrationStorage.ts')
  storage.saveRegistration(valid)
  storage.saveRegistration({ ...valid, email: 'other@example.com' })
  const saved = JSON.parse(items.get(KEY))
  assert.equal(saved.length, 2)
  assert.notEqual(saved[0].id, saved[1].id)
  for (const record of saved) {
    assert.deepEqual(Object.keys(record).sort(), ['createdAt', 'email', 'fullName', 'id', 'phone'])
    assert.equal(new Date(record.createdAt).toISOString(), record.createdAt)
  }
  assert.deepEqual(storage.loadRegistrations(), { records: saved, damaged: false })
})

test('the same email cannot be registered twice', async () => {
  const storage = await load('/src/features/registration/registrationStorage.ts')
  storage.saveRegistration(valid)
  assert.equal(storage.saveRegistration({ ...valid, email: 'TEST@example.com' }).status, 'duplicate')
  assert.equal(JSON.parse(items.get(KEY)).length, 1)
})

test('corrupt registration data is reported and can be replaced', async () => {
  const storage = await load('/src/features/registration/registrationStorage.ts')
  for (const raw of ['', '{broken', 'null', '{}', '[1]', '[{"id":"x"}]']) {
    items.set(KEY, raw)
    assert.deepEqual(storage.loadRegistrations(), { records: [], damaged: true }, raw)
    assert.equal(storage.saveRegistration(valid).status, 'saved')
    assert.equal(storage.loadRegistrations().damaged, false)
  }
})

test('repeated ids in stored data are treated as damage', async () => {
  const storage = await load('/src/features/registration/registrationStorage.ts')
  const record = { id: 'same', ...valid, createdAt: '2026-01-01T00:00:00.000Z' }
  items.set(KEY, JSON.stringify([record, { ...record, fullName: 'Copy' }]))
  assert.deepEqual(storage.loadRegistrations(), { records: [record], damaged: true })
})

test('blocked storage reports failure instead of success', async () => {
  const storage = await load('/src/features/registration/registrationStorage.ts')
  const blocked = () => {
    throw new Error('blocked')
  }
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: blocked, setItem: blocked, removeItem: blocked },
  })
  assert.equal(storage.saveRegistration(valid).status, 'failed')
  assert.equal(storage.clearRegistrations(), false)
})
