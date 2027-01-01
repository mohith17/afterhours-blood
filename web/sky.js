// Draw the skyline once per layout. Night windows and lamps stay put on resize.
export function paintSky() {
  const canvas = document.querySelector('#sky')
  const c = canvas.getContext('2d')
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  const phone = w <= 730
  const ratio = Math.min(devicePixelRatio, 2)
  canvas.width = w * ratio
  canvas.height = h * ratio
  c.scale(ratio, ratio)
  let seed = 77
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const rect = (x, y, width, height, color) => {
    c.fillStyle = color
    c.fillRect(x, y, width, height)
  }
  const dot = (x, y, r, color) => {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  const glow = (x, y, r, color) => {
    const light = c.createRadialGradient(x, y, 0, x, y, r)
    light.addColorStop(0, color)
    light.addColorStop(1, 'transparent')
    dot(x, y, r, light)
  }
  const gradient = (x, y, x2, y2, colors) => {
    const g = c.createLinearGradient(x, y, x2, y2)
    colors.forEach(([n, color]) => g.addColorStop(n, color))
    return g
  }
  const curve = (x, y, u, v, z, t, color, size) => {
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(u, v, z, t)
    c.strokeStyle = color
    c.lineWidth = size
    c.stroke()
  }
  const stage = document.querySelector('#object').getBoundingClientRect()
  const horizon =
    stage.top - canvas.getBoundingClientRect().top + stage.height * 0.626
  const cx = stage.left + stage.width / 2
  rect(
    0,
    0,
    w,
    h,
    gradient(0, 0, 0, horizon, [
      [0, '#0c112a'],
      [0.41, '#2c2b5b'],
      [0.72, '#8a5285'],
      [0.96, '#ff9968'],
      [1, '#ffbf85'],
    ]),
  )
  for (let i = 0; i < 290; i++) {
    const x = rand() * w,
      y = rand() * horizon * 0.82,
      r = rand() ** 3 * 1.3 + 0.25
    c.globalAlpha = 0.25 + rand() * 0.7
    dot(x, y, r, '#fff4cd')
    if (r > 1.4) {
      glow(x, y, r * 7, '#ffd0906b')
      rect(x - 0.4, y - 4, 0.8, 8, '#ffe1a2')
      rect(x - 3, y - 0.4, 6, 0.8, '#ffe1a2')
    }
  }
  c.globalAlpha = 1
  const mx = w * (phone ? 0.87 : 0.8),
    my = horizon * (phone ? 0.531 : 0.4),
    mr = Math.min(w, h) * 0.046
  glow(mx, my, mr * 4, '#ffb5684d')
  glow(mx, my, mr * 1.5, '#ffd2976e')
  dot(
    mx,
    my,
    mr,
    gradient(mx, my - mr, mx, my + mr, [
      [0, '#fff3c5'],
      [1, '#ffc893'],
    ]),
  )
  for (let i = 0; i < 18; i++) {
    const x = w * rand(),
      y = horizon * (0.44 + 0.45 * rand()),
      width = w * (0.06 + 0.18 * rand())
    c.fillStyle = '#ffbec119'
    c.beginPath()
    c.moveTo(x - width, y)
    for (let j = 0; j < 6; j++)
      c.quadraticCurveTo(
        x - width + ((j + 0.5) * width) / 3,
        y - rand() * width * 0.09,
        x - width + ((j + 1) * width) / 3,
        y - rand() * 3,
      )
    c.fill()
  }
  // Three layers of apartment blocks, water tanks, aerials and lit windows.
  for (let layer = 0; layer < 3; layer++) {
    let x = -4
    const color = ['#664366', '#392c50', '#191932'][layer]
    const unit = (phone ? 0.58 : 1) * (layer + 1) * 0.55
    while (x < w) {
      const bw = (24 + rand() * 53) * unit
      const top = horizon * (0.63 + layer * 0.117 + rand() * 0.15) - rand() * 25
      rect(x, top, bw, horizon - top + 10, color)
      rect(x - 2, top - 2, bw + 4, 3, color)
      if (rand() < 0.32) {
        rect(x + bw * 0.4, top - 44 * unit, 1.6, 45 * unit, color)
        rect(x + bw * 0.4 - 6 * unit, top - 33 * unit, 12 * unit, 1.3, color)
        dot(x + bw * 0.4, top - 44 * unit, 1.25, '#ff976c')
      } else if (rand() < 0.52) {
        rect(x + 5, top - 14 * unit, bw * 0.38, 14 * unit, color)
        rect(x + 4, top - 15 * unit, bw * 0.4, 2, color)
      }
      for (let j = x + 6 * unit; j < x + bw - 6 * unit; j += 10 * unit)
        for (let k = top + 9 * unit; k < horizon; k += 13 * unit) {
          if (rand() < 0.45) continue
          const warm = rand() < 0.8
          c.globalAlpha = 0.16 + rand() * 0.65
          rect(j, k, 4 * unit, 6 * unit, warm ? '#ffbf7b' : '#a7a3e3')
          if (warm) glow(j, k, 9 * unit, '#ff965356')
        }
      c.globalAlpha = 1
      x += bw + rand() * 5
    }
  }
  // Timber counter. Soft reflected light beneath the cup.
  rect(
    0,
    horizon - 4,
    w,
    h,
    gradient(0, horizon, 0, h, [
      [0, '#ab6250'],
      [0.012, '#573041'],
      [0.25, '#3b2030'],
      [1, '#0c0c1b'],
    ]),
  )
  glow(cx, horizon, stage.width * 0.53, '#ff9f543f')
  for (let y = horizon + 8; y < h; y += rand() * 3 + 0.3) {
    const x = rand() * w
    curve(
      x - 120,
      y,
      x + 30,
      y + rand() * 4,
      x + rand() * 200,
      y,
      rand() > 0.44 ? '#faa57115' : '#07061655',
      rand() * 2,
    )
  }
  for (let i = 0; i < 10; i++) {
    const x = (w * i) / 8
    curve(x, horizon, x, horizon, x + (x - cx) * 1.2, h, '#140d20aa', 1.4)
  }
  // Trailing foliage on the far parapet.
  for (let i = 0; i < 32; i++) {
    const x = w - (phone ? 45 : 117) * rand(),
      y = horizon - stage.height * (0.1 + 0.38 * rand())
    curve(w + 5, horizon + 6, x + 26, y + 12, x, y, '#14172b', 2)
    c.fillStyle = i % 3 ? '#101528' : '#1f2036'
    c.beginPath()
    c.ellipse(
      x,
      y,
      8 + rand() * 7,
      19 + rand() * 17,
      -rand() * 1.55,
      0,
      Math.PI * 2,
    )
    c.fill()
  }
  // Sagging fairy light cable. Bulbs have individual brass sockets.
  const start = phone ? -w * 0.4 : w * 0.33
  const end = w * 1.1
  const sag = phone ? 76 : Math.min(h * 0.31, 320)
  const drop = (t) => -56 + sag * 4 * t * (1 - t) * 0.69 - 55 * t
  curve(
    start,
    drop(0),
    (start + end) / 2,
    drop(0.5) * 2 - (drop(0) + drop(1)) / 2,
    end,
    drop(1),
    '#11101f',
    3,
  )
  for (let j = 0; j < (phone ? 0 : 15); j++) {
    const t = (j + 0.34) / 15,
      x = start + (end - start) * t
    const y = drop(t),
      length = 10 + rand() * 20
    rect(x - 1, y, 2, length, '#181224')
    rect(x - 4, y + length - 5, 8, 8, '#2d1a1d')
    const cy = y + length + 7
    glow(x, cy, 47, '#ff902048')
    glow(x, cy, 19, '#ffa73bac')
    dot(x, cy, 6, '#ffd27d')
    dot(x, cy, 3.8, '#fff6c6')
  }
  if (phone) {
    rect(
      0,
      0,
      w,
      h,
      gradient(0, 0, 0, h, [
        [0, '#101022bb'],
        [0.24, '#10102266'],
        [0.48, 'transparent'],
        [0.7, '#0e0d1d6b'],
        [0.81, '#10101f'],
        [1, '#10101f'],
      ]),
    )
  } else {
    rect(
      0,
      0,
      w,
      h,
      gradient(0, 0, w, 0, [
        [0, '#0e0e20'],
        [0.19, '#101122f5'],
        [0.33, '#101022e0'],
        [0.58, '#11102426'],
        [1, 'transparent'],
      ]),
    )
  }
}
