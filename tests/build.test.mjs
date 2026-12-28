import assert from 'node:assert/strict'
import { test } from 'node:test'
import { build } from 'vite'

test('the production page forbids outside connections, form posts and inline scripts', async () => {
  const { output } = await build({ logLevel: 'error', build: { write: false } })
  const page = output.find((file) => file.fileName === 'index.html').source
  const policy = page.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1].replaceAll('&#39;', "'")
  for (const rule of ["default-src 'none'", "script-src 'self'", "connect-src 'none'", "form-action 'none'"]) {
    assert.ok(policy.includes(rule), rule)
  }
  assert.ok(!policy.includes('unsafe'))
  assert.ok(page.indexOf('Content-Security-Policy') < page.indexOf('<script'))
  assert.ok(output.every((file) => !file.fileName.includes('design-system')))
})
