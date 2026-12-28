import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

/** Loads TypeScript source for tests, with a cache no dev server shares. */
export async function startVite() {
  const cacheDir = await mkdtemp(join(tmpdir(), 'salman-os-test-'))
  const vite = await createServer({
    cacheDir,
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true },
    appType: 'custom',
    logLevel: 'error',
  })
  return {
    vite,
    async stop() {
      await vite.close()
      await rm(cacheDir, { recursive: true, force: true })
    },
  }
}
