import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

let _cachedMats = null
const _stripeMats = new Map()
const _plateGeoCache = new Map()
let _dumbbellGeos = null

function makeLeatherBumpTexture() {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  if (!ctx) return null
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 4500; i++) {
    const x = (i * 73) % 256
    const y = (i * 137 + Math.floor(i / 256) * 29) % 256
    const v = 108 + ((i * 31) % 44)
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.fillRect(x, y, 2, 2)
  }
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
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')
  if (!ctx) return null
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
      ...(knurlBump ? { bumpMap: knurlBump, bumpScale: 0.0025 } : {}),
    }),
    pad: new THREE.MeshPhysicalMaterial({
      color: '#16252f',
      roughness: 0.62,
      metalness: 0.05,
      clearcoat: 0.14,
      clearcoatRoughness: 0.55,
      ...(leatherBump ? { bumpMap: leatherBump, bumpScale: 0.0025 } : {}),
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
  }
  _stripeMats.set('#37e5c8', _cachedMats.accent)
  return _cachedMats
}

function getStripeMaterial(accent) {
  const M = getHardwareMaterials()
  if (_stripeMats.has(accent)) return _stripeMats.get(accent)
  const mat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.45 })
  _stripeMats.set(accent, mat)
  return mat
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

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.034, 16), M.chrome)
  hub.rotation.x = Math.PI / 2
  grp.add(hub)

  // Shared geometry for both U-bracket side ears (dead invisible bracket mesh removed)
  const earGeo = new RoundedBoxGeometry(radius * 1.1, radius * 1.4, 0.006, 2, 0.002)
  for (const sz of [-0.022, 0.022]) {
    const ear = new THREE.Mesh(earGeo, M.frame)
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

  createRoundedBeam([width + 0.06, 0.045, depth + 0.14], [0, 0.025, 0], M.frameDark, tower, 0.01)

  const postGeo = new RoundedBoxGeometry(0.052, height, 0.052, 3, 0.008)
  const footGeo = new RoundedBoxGeometry(0.09, 0.032, 0.12, 3, 0.008)
  for (const sx of [-width * 0.42, width * 0.42]) {
    const post = new THREE.Mesh(postGeo, M.frame)
    post.position.set(sx, height * 0.5, 0)
    post.castShadow = true
    post.receiveShadow = true
    tower.add(post)

    const foot = new THREE.Mesh(footGeo, M.rubber)
    foot.position.set(sx, 0.016, 0)
    foot.castShadow = true
    foot.receiveShadow = true
    tower.add(foot)
  }

  const guideGeo = new THREE.CylinderGeometry(0.010, 0.010, height - 0.12, 16)
  for (const gx of [-0.09, 0.09]) {
    const guide = new THREE.Mesh(guideGeo, M.chrome)
    guide.position.set(gx, height * 0.5, 0)
    tower.add(guide)
  }

  createRoundedBeam([width + 0.08, 0.075, depth + 0.06], [0, height - 0.02, 0], M.frameDark, tower, 0.012)
  createRoundedBeam([width * 0.35, 0.018, depth * 0.7], [0, height + 0.02, 0], M.accent, tower, 0.004)

  // Moving weight stack: reuse 1 plate geometry + 1 strip geometry across all plates
  const stack = new THREE.Group()
  tower.add(stack)
  const plateGeo = new RoundedBoxGeometry(0.27, 0.038, 0.17, 3, 0.006)
  const stripGeo = new THREE.BoxGeometry(0.05, 0.014, 0.004)
  for (let i = 0; i < platesCount; i++) {
    const py = 0.12 + i * 0.048
    const plate = new THREE.Mesh(plateGeo, M.ironPlate)
    plate.position.set(0, py, 0)
    plate.castShadow = true
    plate.receiveShadow = true
    stack.add(plate)

    const strip = new THREE.Mesh(stripGeo, M.chrome)
    strip.position.set(0, py, 0.087)
    stack.add(strip)
  }

  const topY = 0.12 + platesCount * 0.048
  createRoundedBeam([0.27, 0.042, 0.17], [0, topY, 0], M.frame, stack, 0.006)
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 12), M.pinYellow)
  pin.rotation.x = Math.PI / 2
  pin.position.set(0, 0.12 + 5 * 0.048, 0.105)
  stack.add(pin)

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 12), M.chrome)
  stem.position.set(0, topY + 0.16, 0)
  stack.add(stem)

  return { tower, stack, topY: height - 0.02 }
}

function getPlateGeos(radius, thickness) {
  const key = `${radius.toFixed(4)}|${thickness.toFixed(4)}`
  if (_plateGeoCache.has(key)) return _plateGeoCache.get(key)
  const halfT = thickness / 2
  const innerT = halfT * 0.62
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
  const geos = {
    body: new THREE.LatheGeometry(pts, 36),
    hub: new THREE.CylinderGeometry(0.042, 0.042, thickness + 0.004, 24),
    stripe: new THREE.TorusGeometry(radius * 0.90, 0.004, 8, 32),
  }
  _plateGeoCache.set(key, geos)
  return geos
}

export function createOlympicPlate(radius = 0.21, thickness = 0.048, accent = '#37e5c8') {
  const M = getHardwareMaterials()
  const geos = getPlateGeos(radius, thickness)
  const grp = new THREE.Group()
  const halfT = thickness / 2

  const body = new THREE.Mesh(geos.body, M.rubber)
  body.rotation.z = Math.PI / 2
  body.castShadow = true
  body.receiveShadow = true
  grp.add(body)

  const hub = new THREE.Mesh(geos.hub, M.chrome)
  hub.rotation.z = Math.PI / 2
  grp.add(hub)

  const stripeMat = getStripeMaterial(accent)
  const stripe = new THREE.Mesh(geos.stripe, stripeMat)
  stripe.rotation.y = Math.PI / 2
  stripe.position.x = halfT * 0.98
  grp.add(stripe)
  const stripe2 = new THREE.Mesh(geos.stripe, stripeMat)
  stripe2.rotation.y = Math.PI / 2
  stripe2.position.x = -halfT * 0.98
  grp.add(stripe2)

  return grp
}

export function createRealisticBarbell(length = 1.88, plateRadius = 0.21, includeCollar = true) {
  const M = getHardwareMaterials()
  const bar = new THREE.Group()

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, length * 0.68, 28), M.knurl)
  shaft.rotation.z = Math.PI / 2
  shaft.castShadow = true
  bar.add(shaft)

  const sideRingGeo = new THREE.CylinderGeometry(0.0146, 0.0146, 0.012, 24)
  const centerRingGeo = new THREE.CylinderGeometry(0.0146, 0.0146, 0.14, 24)
  for (const sx of [-0.36, 0, 0.36]) {
    const ring = new THREE.Mesh(sx === 0 ? centerRingGeo : sideRingGeo, M.chrome)
    ring.rotation.z = Math.PI / 2
    ring.position.x = sx
    bar.add(ring)
  }

  const sleeveGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.34, 28)
  const flangeGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.018, 24)
  const collarGeo = includeCollar ? new THREE.CylinderGeometry(0.036, 0.036, 0.032, 24) : null

  for (const side of [-1, 1]) {
    const sleeve = new THREE.Mesh(sleeveGeo, M.chrome)
    sleeve.rotation.z = Math.PI / 2
    sleeve.position.x = side * (length * 0.34 + 0.16)
    sleeve.castShadow = true
    bar.add(sleeve)

    const flange = new THREE.Mesh(flangeGeo, M.chrome)
    flange.rotation.z = Math.PI / 2
    flange.position.x = side * (length * 0.34 + 0.01)
    bar.add(flange)

    const p1 = createOlympicPlate(plateRadius, 0.048, '#37e5c8')
    p1.position.x = side * (length * 0.34 + 0.055)
    bar.add(p1)

    const p2 = createOlympicPlate(plateRadius * 0.80, 0.036, '#3b82f6')
    p2.position.x = side * (length * 0.34 + 0.102)
    bar.add(p2)

    if (includeCollar) {
      const collar = new THREE.Mesh(collarGeo, M.accent)
      collar.rotation.z = Math.PI / 2
      collar.position.x = side * (length * 0.34 + 0.142)
      bar.add(collar)
    }
  }
  return bar
}

export function createRealisticDumbbell() {
  const M = getHardwareMaterials()
  if (!_dumbbellGeos) {
    const handlePts = [
      new THREE.Vector2(0.013, -0.07),
      new THREE.Vector2(0.016, 0),
      new THREE.Vector2(0.013, 0.07),
    ]
    _dumbbellGeos = {
      handle: new THREE.LatheGeometry(handlePts, 24),
      head: new THREE.CylinderGeometry(0.068, 0.068, 0.056, 8),
      ring: new THREE.CylinderGeometry(0.058, 0.068, 0.012, 8),
      cap: new THREE.CylinderGeometry(0.036, 0.036, 0.008, 20),
      dot: new THREE.CylinderGeometry(0.018, 0.018, 0.01, 16),
    }
  }
  const db = new THREE.Group()
  const handle = new THREE.Mesh(_dumbbellGeos.handle, M.knurl)
  handle.rotation.z = Math.PI / 2
  handle.castShadow = true
  db.add(handle)

  for (const s of [-1, 1]) {
    const head = new THREE.Mesh(_dumbbellGeos.head, M.rubber)
    head.rotation.z = Math.PI / 2
    head.position.x = s * 0.098
    head.castShadow = true
    head.receiveShadow = true
    db.add(head)

    const ring = new THREE.Mesh(_dumbbellGeos.ring, M.rubber)
    ring.rotation.z = Math.PI / 2
    ring.position.x = s * 0.066
    db.add(ring)

    const cap = new THREE.Mesh(_dumbbellGeos.cap, M.chrome)
    cap.rotation.z = Math.PI / 2
    cap.position.x = s * 0.128
    db.add(cap)

    const dot = new THREE.Mesh(_dumbbellGeos.dot, M.accent)
    dot.rotation.z = Math.PI / 2
    dot.position.x = s * 0.130
    db.add(dot)
  }
  return db
}

export function createFoamRollerMesh(length = 0.54, radius = 0.062) {
  const M = getHardwareMaterials()
  const grp = new THREE.Group()
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, length + 0.06, 16), M.chrome)
  axle.rotation.z = Math.PI / 2
  grp.add(axle)
  const segLen = length * 0.44
  const padGeo = new THREE.CylinderGeometry(radius, radius, segLen, 24)
  const capGeo = new THREE.CylinderGeometry(radius * 0.82, radius * 0.82, 0.012, 20)
  for (const s of [-1, 1]) {
    const pad = new THREE.Mesh(padGeo, M.pad)
    pad.rotation.z = Math.PI / 2
    pad.position.x = s * (length * 0.26)
    pad.castShadow = true
    grp.add(pad)
    const cap = new THREE.Mesh(capGeo, M.frameDark)
    cap.rotation.z = Math.PI / 2
    cap.position.x = s * (length * 0.49)
    grp.add(cap)
  }
  return grp
}
