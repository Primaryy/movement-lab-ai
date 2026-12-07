import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)

let _cachedMats = null

function makeLeatherBumpTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, 256, 256)
  // Fine leather grain
  for (let i = 0; i < 4500; i++) {
    const x = (i * 73) % 256
    const y = (i * 137 + Math.floor(i / 256) * 29) % 256
    const v = 108 + ((i * 31) % 44)
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.fillRect(x, y, 2, 2)
  }
  // Subtle perimeter stitch lines
  ctx.strokeStyle = '#c8c8c8'
  ctx.lineWidth = 2
  ctx.setLineDash([6, 4])
  ctx.strokeRect(10, 10, 236, 236)
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  return tex
}

function makeKnurlBumpTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#707070'
  ctx.fillRect(0, 0, 128, 128)
  ctx.strokeStyle = '#d8d8d8'
  ctx.lineWidth = 1.5
  for (let i = -128; i < 256; i += 8) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + 128, 128)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(i + 128, 0)
    ctx.lineTo(i, 128)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 2)
  return tex
}

function makePlateStripeTexture(labelText = '20 KG', accent = '#37e5c8') {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#182028'
  ctx.fillRect(0, 0, 256, 256)
  ctx.strokeStyle = accent
  ctx.lineWidth = 10
  ctx.beginPath()
  ctx.arc(128, 128, 96, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#8fa3b0'
  ctx.font = 'bold 24px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(labelText, 128, 56)
  ctx.fillText(labelText, 128, 200)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function getHardwareMaterials() {
  if (_cachedMats) return _cachedMats
  const leatherBump = makeLeatherBumpTexture()
  const knurlBump = makeKnurlBumpTexture()

  _cachedMats = {
    frame: new THREE.MeshStandardMaterial({
      color: '#25323d',
      metalness: 0.72,
      roughness: 0.36,
    }),
    frameDark: new THREE.MeshStandardMaterial({
      color: '#172028',
      metalness: 0.68,
      roughness: 0.45,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: '#d4dee6',
      metalness: 0.94,
      roughness: 0.14,
    }),
    knurl: new THREE.MeshStandardMaterial({
      color: '#bcc8d2',
      metalness: 0.88,
      roughness: 0.34,
      bumpMap: knurlBump,
      bumpScale: 0.0025,
    }),
    pad: new THREE.MeshPhysicalMaterial({
      color: '#16252f',
      roughness: 0.62,
      metalness: 0.05,
      clearcoat: 0.14,
      clearcoatRoughness: 0.55,
      bumpMap: leatherBump,
      bumpScale: 0.0025,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: '#141b22',
      metalness: 0.08,
      roughness: 0.78,
    }),
    ironPlate: new THREE.MeshStandardMaterial({
      color: '#1d252e',
      metalness: 0.55,
      roughness: 0.48,
    }),
    accent: new THREE.MeshStandardMaterial({
      color: '#37e5c8',
      metalness: 0.35,
      roughness: 0.38,
    }),
    pinYellow: new THREE.MeshStandardMaterial({
      color: '#eab308',
      metalness: 0.3,
      roughness: 0.35,
    }),
    cable: new THREE.MeshStandardMaterial({
      color: '#9fb0ba',
      metalness: 0.78,
      roughness: 0.28,
    }),
    pulley: new THREE.MeshStandardMaterial({
      color: '#1b2732',
      metalness: 0.62,
      roughness: 0.35,
    }),
    plateFace: new THREE.MeshStandardMaterial({
      map: makePlateStripeTexture('20 KG', '#37e5c8'),
      metalness: 0.25,
      roughness: 0.65,
    }),
  }
  return _cachedMats
}

export function enableShadows(obj) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true
      child.receiveShadow = true
    }
  })
  return obj
}

export function createRoundedBeam(size, pos, mat, parent, radius = 0.008) {
  const r = Math.min(radius, size[0] * 0.35, size[1] * 0.35, size[2] * 0.35)
  const geo = new RoundedBoxGeometry(size[0], size[1], size[2], 3, r)
  const m = new THREE.Mesh(geo, mat)
  m.position.set(...pos)
  m.castShadow = true
  m.receiveShadow = true
  if (parent) parent.add(m)
  return m
}

export function createLeatherPad(size, pos, parent, rotX = 0) {
  const M = getHardwareMaterials()
  const grp = new THREE.Group()
  grp.position.set(...pos)
  grp.rotation.x = rotX
  const r = Math.min(size[0], size[1], size[2]) * 0.26
  const cushion = new THREE.Mesh(new RoundedBoxGeometry(size[0], size[1], size[2], 4, r), M.pad)
  cushion.castShadow = true
  cushion.receiveShadow = true
  grp.add(cushion)
  // Steel backing tray underneath cushion
  const tray = new THREE.Mesh(
    new RoundedBoxGeometry(size[0] * 0.88, Math.max(0.012, size[1] * 0.28), size[2] * 0.88, 2, 0.004),
    M.frameDark
  )
  tray.position.y = -size[1] * 0.42
  tray.castShadow = true
  grp.add(tray)
  if (parent) parent.add(grp)
  return grp
}

export function createBaseFoot(pos, size = [0.16, 0.032, 0.16], parent) {
  const M = getHardwareMaterials()
  return createRoundedBeam(size, pos, M.rubber, parent, 0.008)
}

export function createPulleyWheel(pos, rotY = Math.PI / 2, radius = 0.056, parent) {
  const M = getHardwareMaterials()
  const grp = new THREE.Group()
  grp.position.copy(pos)
  grp.rotation.y = rotY

  // Lathe profile for V-groove pulley sheave
  const pts = [
    new THREE.Vector2(0.008, -0.014),
    new THREE.Vector2(radius, -0.014),
    new THREE.Vector2(radius * 0.82, 0),
    new THREE.Vector2(radius, 0.014),
    new THREE.Vector2(0.008, 0.014),
  ]
  const wheel = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), M.pulley)
  wheel.rotation.x = Math.PI / 2
  wheel.castShadow = true
  grp.add(wheel)

  // Center chrome bearing cap
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.034, 16), M.chrome)
  hub.rotation.x = Math.PI / 2
  grp.add(hub)

  // U-bracket housing
  const bracket = new THREE.Mesh(
    new RoundedBoxGeometry(radius * 1.4, radius * 1.5, 0.042, 2, 0.005),
    M.frameDark
  )
  bracket.position.y = 0.012
  // Keep bracket thin on sides by using side plates
  bracket.visible = false
  for (const sz of [-0.022, 0.022]) {
    const ear = new THREE.Mesh(new RoundedBoxGeometry(radius * 1.1, radius * 1.4, 0.006, 2, 0.002), M.frame)
    ear.position.set(0, 0.01, sz)
    grp.add(ear)
  }

  if (parent) parent.add(grp)
  return grp
}

export function createWeightStackTower(x, z, parent, opts = {}) {
  const M = getHardwareMaterials()
  const height = opts.height ?? 1.94
  const width = opts.width ?? 0.42
  const depth = opts.depth ?? 0.24
  const platesCount = opts.plates ?? 12

  const tower = new THREE.Group()
  tower.position.set(x, 0, z)
  if (parent) parent.add(tower)

  // Base feet & bottom frame
  createRoundedBeam([width + 0.06, 0.045, depth + 0.14], [0, 0.025, 0], M.frameDark, tower, 0.01)
  // Two vertical structural posts
  for (const sx of [-width * 0.42, width * 0.42]) {
    createRoundedBeam([0.052, height, 0.052], [sx, height * 0.5, 0], M.frame, tower, 0.008)
    createBaseFoot([sx, 0.016, 0], [0.09, 0.032, 0.12], tower)
  }
  // Dual bright chrome guide rods inside weight stack
  for (const gx of [-0.09, 0.09]) {
    const guide = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, height - 0.12, 16), M.chrome)
    guide.position.set(gx, height * 0.5, 0)
    tower.add(guide)
  }
  // Top head cap + shroud
  createRoundedBeam([width + 0.08, 0.075, depth + 0.06], [0, height - 0.02, 0], M.frameDark, tower, 0.012)
  createRoundedBeam([width * 0.35, 0.018, depth * 0.7], [0, height + 0.02, 0], M.accent, tower, 0.004)

  // Moving weight stack
  const stack = new THREE.Group()
  tower.add(stack)
  for (let i = 0; i < platesCount; i++) {
    const py = 0.12 + i * 0.048
    createRoundedBeam([0.27, 0.038, 0.17], [0, py, 0], M.ironPlate, stack, 0.006)
    // Subtle silver weight indicator stripe on front
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.014, 0.004), M.chrome)
    strip.position.set(0, py, 0.087)
    stack.add(strip)
  }
  // Top selector plate + yellow pin
  const topY = 0.12 + platesCount * 0.048
  createRoundedBeam([0.27, 0.042, 0.17], [0, topY, 0], M.frame, stack, 0.006)
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 12), M.pinYellow)
  pin.rotation.x = Math.PI / 2
  pin.position.set(0, 0.12 + 5 * 0.048, 0.105)
  stack.add(pin)

  // Top center selector stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 12), M.chrome)
  stem.position.set(0, topY + 0.16, 0)
  stack.add(stem)

  return { tower, stack, topY: height - 0.02 }
}

export function createOlympicPlate(radius = 0.21, thickness = 0.048, accent = '#37e5c8') {
  const M = getHardwareMaterials()
  const grp = new THREE.Group()
  const halfT = thickness / 2
  const innerT = halfT * 0.62
  // Lathe profile: raised outer rim, recessed inner web, raised inner hub
  const pts = [
    new THREE.Vector2(0.026, -halfT),
    new THREE.Vector2(0.055, -halfT),
    new THREE.Vector2(0.065, -innerT),
    new THREE.Vector2(radius * 0.80, -innerT),
    new THREE.Vector2(radius * 0.84, -halfT),
    new THREE.Vector2(radius, -halfT),
    new THREE.Vector2(radius, halfT),
    new THREE.Vector2(radius * 0.84, halfT),
    new THREE.Vector2(radius * 0.80, innerT),
    new THREE.Vector2(0.065, innerT),
    new THREE.Vector2(0.055, halfT),
    new THREE.Vector2(0.026, halfT),
  ]
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), M.rubber)
  body.rotation.z = Math.PI / 2
  body.castShadow = true
  body.receiveShadow = true
  grp.add(body)

  // Machined steel center collar ring
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, thickness + 0.004, 24), M.chrome)
  hub.rotation.z = Math.PI / 2
  grp.add(hub)

  // Subtle colored stripe ring on rim
  const stripeMat = accent === '#37e5c8' ? M.accent : new THREE.MeshStandardMaterial({ color: accent, roughness: 0.45 })
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.90, 0.004, 8, 36), stripeMat)
  stripe.rotation.y = Math.PI / 2
  stripe.position.x = halfT * 0.98
  grp.add(stripe)
  const stripe2 = stripe.clone()
  stripe2.position.x = -halfT * 0.98
  grp.add(stripe2)

  return grp
}

export function createRealisticBarbell(length = 1.88, plateRadius = 0.21, includeCollar = true) {
  const M = getHardwareMaterials()
  const bar = new THREE.Group()

  // Knurled grip shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, length * 0.68, 28), M.knurl)
  shaft.rotation.z = Math.PI / 2
  shaft.castShadow = true
  bar.add(shaft)

  // Center smooth ring & grip rings
  for (const sx of [-0.36, 0, 0.36]) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.0146, 0.0146, sx === 0 ? 0.14 : 0.012, 24), M.chrome)
    ring.rotation.z = Math.PI / 2
    ring.position.x = sx
    bar.add(ring)
  }

  for (const side of [-1, 1]) {
    // Rotating Olympic sleeve
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 28), M.chrome)
    sleeve.rotation.z = Math.PI / 2
    sleeve.position.x = side * (length * 0.34 + 0.16)
    sleeve.castShadow = true
    bar.add(sleeve)

    // Sleeve stop flange
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.018, 24), M.chrome)
    flange.rotation.z = Math.PI / 2
    flange.position.x = side * (length * 0.34 + 0.01)
    bar.add(flange)

    // Main outer plate + inner secondary plate
    const p1 = createOlympicPlate(plateRadius, 0.048, '#37e5c8')
    p1.position.x = side * (length * 0.34 + 0.055)
    bar.add(p1)

    const p2 = createOlympicPlate(plateRadius * 0.80, 0.036, '#3b82f6')
    p2.position.x = side * (length * 0.34 + 0.102)
    bar.add(p2)

    if (includeCollar) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.032, 24), M.accent)
      collar.rotation.z = Math.PI / 2
      collar.position.x = side * (length * 0.34 + 0.142)
      bar.add(collar)
    }
  }
  return bar
}

export function createRealisticDumbbell() {
  const M = getHardwareMaterials()
  const db = new THREE.Group()

  // Ergonomic contoured chrome-knurled handle (slightly thicker at center palm)
  const handlePts = [
    new THREE.Vector2(0.013, -0.07),
    new THREE.Vector2(0.016, 0),
    new THREE.Vector2(0.013, 0.07),
  ]
  const handle = new THREE.Mesh(new THREE.LatheGeometry(handlePts, 24), M.knurl)
  handle.rotation.z = Math.PI / 2
  handle.castShadow = true
  db.add(handle)

  // Pro-style hex/octagonal chamfered rubber heads
  for (const s of [-1, 1]) {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.056, 8), M.rubber)
    head.rotation.z = Math.PI / 2
    head.position.x = s * 0.098
    head.castShadow = true
    head.receiveShadow = true
    db.add(head)

    // Beveled inner & outer collars
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.012, 8), M.rubber)
    ring.rotation.z = Math.PI / 2
    ring.position.x = s * 0.066
    db.add(ring)

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.008, 20), M.chrome)
    cap.rotation.z = Math.PI / 2
    cap.position.x = s * 0.128
    db.add(cap)

    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 16), M.accent)
    dot.rotation.z = Math.PI / 2
    dot.position.x = s * 0.130
    db.add(dot)
  }
  return db
}

export function createFoamRollerMesh(length = 0.54, radius = 0.062) {
  const M = getHardwareMaterials()
  const grp = new THREE.Group()
  // Inner steel axle
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, length + 0.06, 16), M.chrome)
  axle.rotation.z = Math.PI / 2
  grp.add(axle)
  // Two split rollers with center gap & end caps
  for (const s of [-1, 1]) {
    const segLen = length * 0.44
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, segLen, 24), M.pad)
    pad.rotation.z = Math.PI / 2
    pad.position.x = s * (length * 0.26)
    pad.castShadow = true
    grp.add(pad)
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.82, radius * 0.82, 0.012, 20), M.frameDark)
    cap.rotation.z = Math.PI / 2
    cap.position.x = s * (length * 0.49)
    grp.add(cap)
  }
  return grp
}
