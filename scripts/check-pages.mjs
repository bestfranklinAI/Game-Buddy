// Check the files that GitHub Pages actually receives, including lazy camera assets.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('https://bestfranklinai.github.io/Game-Buddy/')
const read = file => readFileSync(join('dist', file), 'utf8')

function checkAsset(src) {
  const url = new URL(src, root)
  assert.ok(url.href.startsWith(root.href), `Asset outside the project path: ${src}`)
  const file = statSync(join('dist', url.pathname.slice(root.pathname.length)))
  assert.ok(file.isFile() && file.size > 0, `Missing or empty asset: ${src}`)
}

const html = read('index.html')
assert.match(html, /<title>Game Buddy<\/title>/)
for (const [, src] of html.matchAll(/(?:src|href)="([^"]+)"/g)) checkAsset(src)

const manifest = JSON.parse(read('manifest.webmanifest'))
assert.equal(manifest.name, 'Game Buddy')
assert.equal(manifest.start_url, root.pathname)
assert.equal(manifest.scope, root.pathname)
for (const icon of manifest.icons) checkAsset(icon.src)
assert.ok(read('registerSW.js').includes(root.pathname + 'sw.js'))
for (const file of ['sw.js', 'bunny.svg', 'LICENSE.txt', 'NOTICES.txt', 'THIRD-PARTY-LICENSES.md']) checkAsset(file)

const scripts = readdirSync('dist/assets').filter(name => name.endsWith('.js'))
assert.ok(scripts.some(name => read('assets/' + name).includes(root.pathname + 'hand-model/')),
  'Hand tracking must load from the project path')
for (const file of ['hands.js', 'hands.binarypb', 'hand_landmark_lite.tflite',
  'hands_solution_packed_assets.data', 'hands_solution_packed_assets_loader.js',
  'hands_solution_simd_wasm_bin.wasm', 'hands_solution_wasm_bin.wasm',
  'hands_solution_simd_wasm_bin.js', 'hands_solution_wasm_bin.js']) {
  checkAsset('hand-model/' + file)
}
console.log('Verified Pages assets, PWA scope, licence files and hand model at', root.pathname)
