// Run node scripts/phone-preview.mjs after replacing docs/phone.png.
// Embed the screenshot so GitHub can display the SVG without external resources.
import { readFileSync, writeFileSync } from 'node:fs'

const docs = new URL('../docs/', import.meta.url)
const png = readFileSync(new URL('phone.png', docs))
const width = png.readUInt32BE(16)
const height = png.readUInt32BE(20)
const frame = Math.round(height * 0.6)
writeFileSync(new URL('phone-preview.svg', docs), `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${frame}" height="${height}" viewBox="${(width-frame)/2} 0 ${frame} ${height}">
  <image width="${width}" height="${height}" xlink:href="data:image/png;base64,${png.toString('base64')}"/>
</svg>\n`)
