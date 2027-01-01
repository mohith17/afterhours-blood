import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export async function mount(canvas, fallback) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-100, 100, 100, -100, 1, 1000)
  camera.position.set(0, 172, 340)
  camera.lookAt(0, 40, 0)
  const env = new RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(env, 0, 0.1, 100, { size: 64 }).texture
  scene.environmentIntensity = 0.34
  env.dispose()
  pmrem.dispose()
  const light = (hex, strength, x, y, z) => {
    const l = new T.DirectionalLight(hex, strength)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(0xffdeb3, 1.85, -6, 6, 2)
  light(0xff9c5c, 1.8, 4, 2, -5)
  light(0xc3bbff, 0.28, 2, 1, 2)
  const { scene: cup } = await new GLTFLoader().loadAsync('/cup.glb')
  cup.scale.setScalar(1000)
  scene.add(cup)
  const tea = cup.getObjectByName('Chai')
  const glaze = cup.getObjectByName('Bowl').material
  const gold = cup.getObjectByName('Constellation').material
  gold.emissive.setHex(0xffbc54)
  gold.emissiveIntensity = 0.38
  const saucer = cup.getObjectByName('Saucer')
  // Darken the lower wall where the saucer occludes the skylight.
  const bowl = cup.getObjectByName('Bowl')
  const wall = bowl.geometry.attributes.position
  const tint = []
  for (let i = 0; i < wall.count; i++) {
    const x = wall.getX(i),
      y = wall.getY(i)
    const k =
      (0.36 + 0.64 * Math.min(1, Math.max(0, (y - 12) / 55))) *
      (0.85 - (0.15 * x) / 48)
    tint.push(k, k, k + 0.065)
  }
  bowl.geometry.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  bowl.material = glaze.clone()
  bowl.material.vertexColors = true
  // Contact darkening over the porcelain well, plus a fine speckled milk froth.
  function disk(radius, y, texture) {
    const mesh = new T.Mesh(
      new T.CircleGeometry(radius, 64),
      new T.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
      }),
    )
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = y
    scene.add(mesh)
    return mesh
  }
  function paint(draw) {
    const img = document.createElement('canvas')
    img.width = img.height = 512
    const ctx = img.getContext('2d')
    ctx.translate(256, 256)
    draw(ctx)
    const map = new T.CanvasTexture(img)
    map.colorSpace = T.SRGBColorSpace
    return map
  }
  const shade = paint((ctx) => {
    const g = ctx.createRadialGradient(0, 0, 112, 0, 0, 247)
    g.addColorStop(0, '#361729ef')
    g.addColorStop(0.3, '#38152577')
    g.addColorStop(1, '#58253300')
    ctx.fillStyle = g
    ctx.fillRect(-256, -256, 512, 512)
  })
  const shadeMat = new T.MeshBasicMaterial({
    map: shade,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  })
  const shadow = new T.Mesh(saucer.geometry.clone(), shadeMat)
  const { position, uv } = shadow.geometry.attributes
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, 0.5 + position.getX(i) / 133, 0.5 + position.getZ(i) / 133)
  saucer.add(shadow)
  const foam = disk(
    43.5,
    71.14,
    paint((ctx) => {
      let seed = 124
      const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
      for (let i = 0; i < 2000; i++) {
        const a = rand() * Math.PI * 2
        const r =
          253 -
          rand() ** 3 * (26 + 19 * Math.cos(5 * a)) -
          (i % 18 === 0 ? rand() * 160 : 0)
        const size = 0.4 + rand() ** 3 * 5.7
        ctx.beginPath()
        ctx.arc(Math.cos(a) * r, Math.sin(a) * r, size, 0, Math.PI * 2)
        ctx.fillStyle = '#f9bc76ab'
        ctx.fill()
        ctx.strokeStyle = '#ffeac582'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }),
  )
  let angle = 0,
    start
  const draw = () => renderer.render(scene, camera)
  function turn(degrees) {
    angle = ((((degrees + 180) % 360) + 360) % 360) - 180
    cup.rotation.y = (angle * Math.PI) / 180
    canvas.setAttribute('aria-valuenow', Math.round(angle))
    draw()
  }
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId)
    start = { x: e.clientX, angle }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (start && canvas.hasPointerCapture(e.pointerId))
      turn(start.angle + ((e.clientX - start.x) * 300) / canvas.clientWidth)
  })
  canvas.addEventListener('lostpointercapture', () => {
    start = null
  })
  canvas.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    turn(
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? 179
          : angle + (e.key === 'ArrowRight' ? 15 : -15),
    )
  })
  document.querySelector('#reset').onclick = () => turn(0)
  canvas.addEventListener('webglcontextlost', fallback)
  const resize = () => {
    const width = Math.min(
      1700,
      Math.round(
        canvas.parentElement.clientWidth * Math.max(1.5, devicePixelRatio),
      ),
    )
    renderer.setSize(width, width, false)
    draw()
  }
  resize()
  new ResizeObserver(resize).observe(canvas.parentElement)
  return {
    color(hex) {
      glaze.color.set(hex)
      bowl.material.color.set(hex)
      draw()
    },
    height(mm) {
      tea.visible = foam.visible = mm > 0
      const r = mm < 39 ? 41 : 42 + ((mm - 39) * 2) / 39
      tea.scale.x = tea.scale.z = (0.001 * r) / 43.75
      tea.position.y = (mm - 71) / 1000
      foam.position.y = mm + 0.14
      foam.scale.setScalar(r / 43.75)
      draw()
    },
  }
}
