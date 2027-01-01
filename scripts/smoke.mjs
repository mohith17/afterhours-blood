import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
const args = [
  '--enable-unsafe-swiftshader',
  '--use-angle=swiftshader',
  '--use-fake-device-for-media-stream',
  '--autoplay-policy=no-user-gesture-required',
]
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_BIN ||
    (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args,
})
const url = 'http://127.0.0.1:5173'
const errors = []
const capture = process.argv.includes('--posters')
await mkdir('build/shots', { recursive: true })
async function page(still = false) {
  const p = await browser.newPage({
    viewport: still
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    permissions: ['microphone'],
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(90000)
  if (still)
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        return type === 'webgl2' ? null : get.call(this, type, ...rest)
      }
    })
  p.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 160))
  })
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(url)
  await p.waitForSelector(still ? '#still' : '#model')
  await p.locator('#sip:enabled').waitFor()
  return p
}
async function join(p, name) {
  await p.click('#voice')
  await p.fill('#name', name)
  await p.click('#join button')
  await p.locator('#call').waitFor({ timeout: 30000 })
  assert.equal(await p.textContent('#mic'), 'Unmute')
}
try {
  if (!capture) {
    const a = await page(true),
      b = await page(true)
    await a.click('#sip')
    assert.equal(await a.textContent('#meter span'), '3 sips left')
    await a.setViewportSize({ width: 320, height: 720 })
    await a.screenshot({ path: 'build/shots/still.png', fullPage: true })
    await join(a, 'Asha')
    await join(b, 'Ben')
    await a.getByText('Ben · muted').waitFor()
    await a.click('#mic')
    await b.getByText('Asha · mic on').waitFor({ timeout: 12000 })
    await b.waitForFunction(
      () =>
        [...document.querySelectorAll('audio')].some(
          (x) => x.currentTime > 0 && !x.paused,
        ),
      null,
      { timeout: 12000 },
    )
    await a.click('#mic')
    await b.getByText('Asha · muted').waitFor()
    await b.context().clearPermissions()
    await b.context().grantPermissions([], { origin: url })
    assert.equal(
      await b.evaluate(
        async () =>
          (await navigator.permissions.query({ name: 'microphone' })).state,
      ),
      'denied',
    )
    await b.click('#mic')
    await b.getByText(/Microphone unavailable/).waitFor({ timeout: 8000 })
    await a.click('#leave')
    await b.getByText(/Asha/).waitFor({ state: 'detached' })
    await b.click('#leave')
    await a.close()
    await b.close()
    console.log(
      'Passed still view, two LiveKit guests, synthetic audio, mute, denied mic and leave',
    )
  }
  const p = await page()
  await p.evaluate(() => document.fonts.ready)
  const bounds = await p.locator('#model').boundingBox()
  await p.mouse.move(
    bounds.x + bounds.width * 0.5,
    bounds.y + bounds.height * 0.5,
  )
  await p.mouse.down()
  await p.mouse.move(
    bounds.x + bounds.width * 0.65,
    bounds.y + bounds.height * 0.5,
  )
  await p.mouse.up()
  assert.notEqual(await p.getAttribute('#model', 'aria-valuenow'), '0')
  await p.click('#reset')
  await p.click('#details')
  await p.getByText('Blood online').waitFor()
  await p.keyboard.press('Escape')
  await p.locator('#model').press('ArrowRight')
  assert.equal(await p.getAttribute('#model', 'aria-valuenow'), '15')
  await p.click('#reset')
  assert.equal(await p.getAttribute('#model', 'aria-valuenow'), '0')
  for (let i = 4; i >= 0; i--) {
    if (capture) {
      const data = await p.evaluate(() =>
        document.querySelector('#model').toDataURL('image/webp', 0.9),
      )
      await writeFile(
        'build/shots/poster' + (i === 4 ? '' : i) + '.webp',
        Buffer.from(data.split(',')[1], 'base64'),
      )
    }
    await p.click('#sip')
  }
  assert.equal(await p.textContent('#meter span'), '4 sips left')
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 680],
    [768, 1024],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForFunction(
      () => document.getElementById('sky').clientWidth === innerWidth,
    )
    await p.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    )
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
    await p.screenshot({
      path: 'build/shots/' + width + '.png',
      fullPage: true,
    })
  }
  await p.click('[title="Iris"]')
  assert.equal(await p.textContent('#finish'), 'Iris glaze')
  console.log('Passed native health, rotation, sip, refill, resize and glaze')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
