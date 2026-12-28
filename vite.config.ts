import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vite'

/**
 * The production page may load only its own files and may not send data anywhere:
 * "connect-src" and "form-action" enforce what REGISTRATION.EXE promises.
 * Development is exempt, because Vite's live reload needs inline scripts and a socket.
 */
const contentSecurityPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "connect-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
].join('; ')

function securityPolicy(): Plugin {
  return {
    name: 'salman-os:security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy },
        injectTo: 'head-prepend',
      },
    ],
  }
}

/**
 * Hosts serve 404.html, with a 404 status, for addresses that match no route.
 * It is a copy of the page, so the app shows its own "Page not found" screen.
 */
function notFoundPage(): Plugin {
  return {
    name: 'salman-os:not-found-page',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const page = bundle['index.html']
      if (page?.type !== 'asset') this.error('index.html is missing from the build')
      this.emitFile({ type: 'asset', fileName: '404.html', source: page.source })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), securityPolicy(), notFoundPage()],
})
