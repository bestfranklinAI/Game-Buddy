import { defineConfig, type Plugin } from 'vite'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'

// MediaPipe loads its graph, workers and binary assets by their original names.
// Keep them same-origin and out of the default service worker download.
function handModel(): Plugin {
  const folder = dirname(createRequire(import.meta.url).resolve('@mediapipe/hands'))
  const files = readdirSync(folder).filter(name =>
    /\.(js|data|binarypb|wasm|tflite)$/.test(name) && !name.endsWith('_full.tflite'))
  return {
    name: 'local-hand-model',
    configureServer(server) {
      server.middlewares.use(server.config.base + 'hand-model/', (request, response, next) => {
        const name = request.url?.slice(1) ?? ''
        if (!files.includes(name)) return next()
        response.setHeader('Content-Type', name.endsWith('.js') ? 'text/javascript'
          : name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream')
        response.end(readFileSync(join(folder,name)))
      })
    },
    generateBundle() {
      this.emitFile({type:'asset',fileName:'LICENSE.txt',source:readFileSync('LICENSE')})
      for (const name of files) {
        this.emitFile({type:'asset',fileName:'hand-model/'+name,source:readFileSync(join(folder,name))})
      }
    }
  }
}

export default defineConfig({
  base: '/Game-Buddy/',
  build: { license: { fileName: 'THIRD-PARTY-LICENSES.md' } },
  plugins: [
    handModel(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['buddy.svg'],
      manifest: {
        name: 'Game Buddy',
        short_name: 'Game Buddy',
        description: 'Explore numbers, shapes, patterns, fractions and time.',
        theme_color: '#d6f2ff',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [{ src:'buddy.svg', sizes:'any', type:'image/svg+xml' }]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,mp3,wav}'],
        globIgnores: ['hand-model/**'],
      }
    })
  ],
})
