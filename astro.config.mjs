import { defineConfig } from 'astro/config'
import node from '@astrojs/node'
import { existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve, sep } from 'node:path'
import { removePreviewBrandFiles, showPreviewBrandMarks } from './scripts/brand-policy.mjs'

if (existsSync('.env')) process.loadEnvFile('.env')
const previewBrandMarks = showPreviewBrandMarks(process.env.GUIDE_RELEASE)
const origin = new URL(process.env.PUBLIC_SITE_URL || 'http://localhost:4321')
const demo = new URL(process.env.PUBLIC_PREVIEW_URL || 'http://127.0.0.1:4322')
const local = (host) => ['127.0.0.1', 'localhost', '[::1]'].includes(host.hostname)
for (const url of [origin, demo]) {
  if (
    (url.protocol !== 'https:' && !(local(url) && url.protocol === 'http:')) ||
    url.username ||
    url.password ||
    url.href !== url.origin + '/'
  )
    throw Error('Set a valid site and preview origin')
}
if (origin.origin === demo.origin || origin.hostname === demo.hostname || local(origin) !== local(demo))
  throw Error('Use separate gallery and preview hosts')

export default defineConfig({
  site: origin.origin,
  trailingSlash: 'never',
  adapter: node({ mode: 'standalone', staticHeaders: true, bodySizeLimit: 384 * 1024 }),
  security: {
    allowedDomains: [
      {
        protocol: origin.protocol.slice(0, -1),
        hostname: origin.hostname,
        port: origin.port || undefined,
      },
    ],
    csp: {
      directives: [
        "default-src 'none'",
        "base-uri 'none'",
        "object-src 'none'",
        "form-action 'self'",
        "img-src 'self'",
        "media-src 'self' blob:",
        "font-src 'self'",
        "connect-src 'self'",
        'frame-src ' + demo.origin,
        "frame-ancestors 'none'",
      ],
    },
  },
  devToolbar: { enabled: false },
  markdown: { syntaxHighlight: false },
  build: { format: 'directory', inlineStylesheets: 'never' },
  server: { host: origin.hostname, port: Number(origin.port || (local(origin) ? 4321 : 443)) },
  vite: {
    // Remove copied artwork before Astro builds its server-side static file manifest.
    plugins: previewBrandMarks
      ? []
      : [
          {
            name: 'hoverli-release-brand-marks',
            apply: 'build',
            writeBundle(output) {
              if (this.environment.name === 'client' && output.dir)
                removePreviewBrandFiles(pathToFileURL(resolve(output.dir) + sep))
            },
          },
        ],
    define: {
      __HOVERLI_PRO__: JSON.stringify(process.env.GUIDE_PRO === '1'),
      'import.meta.env.PREVIEW_BRAND_MARKS': JSON.stringify(previewBrandMarks),
    },
    server: {
      strictPort: true,
      fs: {
        deny: [
          '**/.env*',
          '**/.git/**',
          '**/.local/**',
          '**/.impeccable/**',
          '**/.preview/**',
          '**/test-results/**',
          '**/*.MD',
          '**/*.md',
          '**/*.pem',
          '**/*.key',
          '**/*.sql',
          '**/tests/**',
          '**/scripts/migrations/**',
          '**/outputs/**',
          '**/references/**',
        ],
      },
    },
  },
})
