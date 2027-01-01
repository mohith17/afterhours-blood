import { paintSky } from './sky.js'
import { initVoice } from './voice.js'
const el = (id) => document.getElementById(id)
let scene,
  level = 4
const canvas = el('model')
const buttons = document.querySelectorAll('.colors button')
const poster = () => {
  el('poster').src = [
    '/poster0.webp',
    '/poster1.webp',
    '/poster2.webp',
    '/poster3.webp',
    '/poster.webp',
  ][level]
}
buttons.forEach((b) => (b.disabled = true))
function still() {
  scene = null
  poster()
  canvas.hidden = true
  el('poster').hidden = false
  el('tools').hidden = true
  el('still').hidden = false
  document.querySelector('.colors').hidden = true
  el('graphics').textContent = 'Still view'
  el('mode').textContent = 'Still view'
}
function render(blood) {
  el('sip').disabled = false
  el('sip').querySelector('span').textContent = level
    ? 'Take a sip'
    : 'Refill cup'
  el('meter').querySelector('span').textContent =
    level === 1 ? '1 sip left' : level ? level + ' sips left' : 'Cup empty'
  el('meter')
    .querySelectorAll('i')
    .forEach((bar, i) => bar.classList.toggle('empty', i >= level))
  el('steam').hidden = !level
  if (!scene) poster()
  scene?.height(blood.chai_height(level))
  el('sip').onclick = () => {
    level = blood.chai_sip(level)
    render(blood)
  }
}
el('about').onclick = el('details').onclick = () => el('notes').showModal()
new ResizeObserver(paintSky).observe(document.querySelector('.world'))
document.fonts.ready.then(paintSky)
paintSky()
if (import.meta.env.MODE === 'standalone') {
  el('voice').hidden = true
  el('health').textContent = 'Offline edition'
} else {
  initVoice()
  fetch('/api/health')
    .then((r) => r.json())
    .then((data) => {
      el('health').textContent =
        data.runtime === 'blood' ? 'Blood online' : 'Offline'
    })
    .catch(() => (el('health').textContent = 'Offline'))
}
const module = fetch('/chai.wasm')
  .then((r) => r.arrayBuffer())
  .then((bytes) => WebAssembly.instantiate(bytes))
  .then(({ instance }) => {
    el('runtime').textContent = 'Blood · Wasm'
    render(instance.exports)
    return instance.exports
  })
  .catch(() => {
    el('runtime').textContent = 'Unavailable'
    el('meter').textContent = 'Reload to enable sips'
  })
try {
  if (
    !canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    })
  )
    throw Error('WebGL 2 unavailable')
  const { mount } = await import('./scene.js')
  scene = await mount(canvas, still)
  const blood = await module
  if (blood) render(blood)
  el('poster').hidden = true
  el('tools').hidden = false
  canvas.hidden = false
  el('mode').textContent = 'Interactive 3D'
  el('graphics').textContent = 'WebGL 2'
  buttons.forEach((b) => (b.disabled = false))
  buttons.forEach(
    (button, i) =>
      (button.onclick = () => {
        buttons.forEach((b) =>
          b.setAttribute('aria-pressed', String(b === button)),
        )
        el('finish').textContent = button.title + ' glaze'
        scene.color([0x267573, 0x6955ac, 0xb35144, 0xf6dfb9][i])
      }),
  )
} catch (error) {
  console.warn('Using the still cup', error)
  still()
}
