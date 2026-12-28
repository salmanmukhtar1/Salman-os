import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { startVite } from './helpers.mjs'

let stop
let repositories
let routes
let config

before(async () => {
  const server = await startVite()
  stop = server.stop
  repositories = (await server.vite.ssrLoadModule('/src/features/projects/repositories.ts')).repositories
  const router = await readFile(new URL('../src/app/router.tsx', import.meta.url), 'utf8')
  routes = Array.from(router.matchAll(/path: '([^']+)'/g), ([, path]) => path)
  config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
})

after(() => stop())

/** The sources use only groups and character classes, which mean the same in a RegExp. */
const isServed = (path) =>
  path === '/' || config.rewrites.some(({ source }) => new RegExp(`^${source}$`).test(path))

test('Vercel serves the app for every route and repository, in any letter case', () => {
  const pages = routes
    .filter((route) => route !== '*')
    .flatMap((route) =>
      route.includes(':projectId') ? repositories.map(({ id }) => route.replace(':projectId', id)) : [route],
    )
  assert.ok(pages.length > repositories.length)
  for (const page of pages) {
    assert.ok(isServed(page), page)
    assert.ok(isServed(page.toUpperCase()), page.toUpperCase())
  }
})

test('every other address is left to 404.html', () => {
  const unknown = ['/wrong', '/projects/nope', '/inspect/nope', '/inspect', '/projects/react/x', '/projects/reactx']
  for (const path of [...unknown, '/assets/missing.js']) assert.ok(!isServed(path), path)
})

test('no cache rule is set, because it would also apply to missing files', () => {
  const keys = config.headers.flatMap(({ headers }) => headers.map(({ key }) => key.toLowerCase()))
  assert.ok(keys.includes('content-security-policy'))
  assert.ok(!keys.some((key) => key.includes('cache-control')))
})
