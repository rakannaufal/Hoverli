import { defineConfig } from 'astro/config'

// Never inherit the main app's adapter, .env or public/ tree.
export default defineConfig({
  site: 'https://hoverli.vercel.app',
  outDir: '../build/hoverli-pages',
  publicDir: './static',
  trailingSlash: 'never',
  output: 'static',
  build: { format: 'file', inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
})
