// A portable, offline model viewer. The voice SDK and local API are excluded.
import { build } from 'vite'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const result = await build({
  mode: 'standalone',
  build: {
    write: false,
    assetsInlineLimit: 1e7,
    modulePreload: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const output = (result[0] ?? result).output
let html = output.find((f) => f.fileName === 'index.html').source
const css = output.find((f) => f.fileName.endsWith('.css')).source
const js = output.find((f) => f.type === 'chunk').code
html = html
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () =>
      '<script type="module">' +
      js.replaceAll('</script', '<\\/script') +
      '</script>',
  )
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
const assets = {
  'cup.glb': 'model/gltf-binary',
  'chai.wasm': 'application/wasm',
  'moon.svg': 'image/svg+xml',
}
for (const suffix of ['', 0, 1, 2, 3])
  assets['poster' + suffix + '.webp'] = 'image/webp'
for (const [name, mime] of Object.entries(assets)) {
  const url =
    'data:' +
    mime +
    ';base64,' +
    readFileSync('public/' + name).toString('base64')
  html = html.replaceAll('/' + name, url)
}
const notices = [
  'three',
  '@fontsource/instrument-serif',
  '@fontsource-variable/dm-sans',
]
  .map((name) => readFileSync('node_modules/' + name + '/LICENSE', 'utf8'))
  .join('\n')
mkdirSync('build', { recursive: true })
writeFileSync('build/Midnight-Chai.html', html + '\n<!--\n' + notices + '\n-->')
