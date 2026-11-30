// Injects the server-rendered app into dist/index.html so content paints before JavaScript.
import { readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const { render } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href)
const file = path.join(root, 'dist', 'index.html')
const html = await readFile(file, 'utf8')
if (!html.includes('<div id="root"></div>')) throw new Error('root placeholder not found')
// Preload the latin display and body faces so the headline never waits on CSS discovery.
const assets = await readdir(path.join(root, 'dist', 'assets'))
const preloads = ['instrument-serif-latin-400-normal', 'instrument-serif-latin-400-italic', 'schibsted-grotesk-latin-wght-normal']
  .map((name) => assets.find((f) => f.startsWith(name) && f.endsWith('.woff2')))
  .filter(Boolean)
  .map((f) => `<link rel="preload" href="./assets/${f}" as="font" type="font/woff2" crossorigin>`)
  .join('\n    ')
const out = html
  .replace('<div id="root"></div>', `<div id="root">${render()}</div>`)
  .replace('</title>', `</title>\n    ${preloads}`)
await writeFile(file, out)
await rm(path.join(root, 'dist-ssr'), { recursive: true, force: true })
console.log('✓ prerendered dist/index.html')
