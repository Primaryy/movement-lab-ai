import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { V } from './standingPose.js'
import { isCustomMachine, createCustomEquipment } from './customMachines.js'
import {
  getHardwareMaterials,
  createRoundedBeam,
  createLeatherPad,
  createBaseFoot,
  createPulleyWheel,
  createWeightStackTower,
  createFoamRollerMesh,
  enableShadows,
} from './realisticHardware.js'

// Optional photo-to-3D GLB overrides: drop a .glb into web/public/equipment/<id>.glb and map it here.
export const GLB_EQUIPMENT_OVERRIDES = {}

export function createMachineEquipment(scene, id) {
  if (isCustomMachine(id)) return createCustomEquipment(scene, id)

  const M = getHardwareMaterials()
  const group = new THREE.Group()
  group.name = `equipment-${id}`
  scene.add(group)

  const segment = (radius = 0.025, mat = M.frame, parent = group) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 20), mat)
    m.castShadow = true
    parent.add(m)
    return m
  }
  const link = (mesh, a, b) => {
    mesh.position.copy(a).add(b).multiplyScalar(0.5)
    mesh.scale.y = Math.max(0.01, a.distanceTo(b))
    mesh.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
  }
  const rod = (a, b, r = 0.024, mat = M.frame) => {
    const m = segment(r, mat)
    link(m, V(...a), V(...b))
    return m
  }

  const standing = ['cable-pushdown', 'cable-curl', 'face-pull'].includes(id)
  const isRow = id === 'cable-row'
  const isLeg = ['leg-extension', 'seated-leg-curl'].includes(id)
  const isChest = ['machine-chest-press', 'machine-shoulder-press'].includes(id)
  const isCurl = id === 'cable-curl'
  const isFace = id === 'face-pull'
  const towerZ = isRow ? 1.05 : standing ? 0.80 : -0.44

  // Base platform with rubber corner feet
  createRoundedBeam([1.35, standing ? 0.05 : 0.06, standing ? 0.65 : isRow ? 1.72 : 1.18], [0.15, standing ? 0.025 : 0.03, standing ? 0.80 : isRow ? 0.35 : 0.14], M.frameDark, group, 0.01)

  // Realistic dual-chrome-guide weight stack tower
  const { stack } = createWeightStackTower(0.66, towerZ, group, { height: 1.94, width: 0.42, depth: 0.24 })

  // Leather seat & backrest with metal backing trays
  if (!standing) {
    createLeatherPad([0.44, 0.085, 0.40], [0, 0.445, 0.08], group)
    createRoundedBeam([0.075, 0.40, 0.075], [0, 0.23, 0.08], M.frame, group, 0.008)
    createBaseFoot([0, 0.016, 0.08], [0.18, 0.032, 0.18], group)
    if (!isRow) {
      createLeatherPad([0.40, 0.66, 0.08], [0, 0.82, -0.14], group)
      createRoundedBeam([0.07, 0.72, 0.07], [0, 0.77, -0.22], M.frame, group, 0.008)
    }
  }

  if (id === 'lat-pulldown') {
    createRoundedBeam([0.74, 0.055, 0.055], [0.33, 1.95, towerZ], M.frame, group, 0.008)
    rod([0.66, 1.95, towerZ], [0, 1.95, 0.20], 0.026, M.frame)
    createRoundedBeam([0.06, 1.92, 0.06], [0, 0.98, -0.26], M.frame, group, 0.008)
    createPulleyWheel(V(0.66, 1.92, towerZ), Math.PI / 2, 0.052, group)
    // Thigh hold-down foam roller
    const kneePad = createFoamRollerMesh(0.56, 0.062)
    kneePad.position.set(0, 0.65, 0.28)
    group.add(kneePad)
    rod([0, 0.44, 0.20], [0, 0.65, 0.28], 0.022, M.chrome)
  }

  if (isRow) {
    for (const s of [-1, 1]) {
      const fp = createRoundedBeam([0.22, 0.045, 0.32], [s * 0.15, 0.10, 0.70], M.rubber, group, 0.008)
      fp.rotation.x = -0.45
    }
    rod([0.66, 0.45, towerZ], [0, 0.45, towerZ], 0.025, M.frame)
    rod([0.66, 1.92, towerZ], [0.66, 0.45, towerZ], 0.006, M.cable)
    createPulleyWheel(V(0.66, 1.92, towerZ), Math.PI / 2, 0.05, group)
    createPulleyWheel(V(0.66, 0.45, towerZ), Math.PI / 2, 0.05, group)
  }

  if (standing) {
    const py = isCurl ? 0.25 : isFace ? 1.48 : 1.95
    rod([0.66, py, towerZ], [0, py, 0.48], 0.026, M.frame)
    createPulleyWheel(V(0.66, 1.92, towerZ), Math.PI / 2, 0.05, group)
  }

  if (id === 'seated-leg-curl') {
    const thighPad = createFoamRollerMesh(0.56, 0.062)
    thighPad.position.set(0, 0.65, 0.25)
    group.add(thighPad)
    rod([0, 0.44, 0.18], [0, 0.65, 0.25], 0.022, M.chrome)
  }

  const movingHandles = []
  const levers = []
  let legRoller = null

  if (isChest) {
    for (const s of [-1, 1]) {
      const topH = id === 'machine-shoulder-press' ? 1.75 : 1.43
      createRoundedBeam([0.055, topH, 0.055], [s * 0.46, topH * 0.5, -0.22], M.frame, group, 0.008)
      createBaseFoot([s * 0.46, 0.016, -0.22], [0.16, 0.032, 0.16], group)
      levers.push(segment(0.023, M.frame))
      movingHandles.push(segment(0.017, M.knurl))
    }
  } else if (isLeg) {
    for (const s of [-1, 1]) {
      rod([s * 0.29, 0.42, -0.10], [s * 0.29, 0.54, -0.02], 0.018, M.knurl)
      levers.push(segment(0.022, M.chrome))
      // Pivot cam hub at knee axis
      const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 24), M.frameDark)
      cam.rotation.z = Math.PI / 2
      cam.position.set(s * 0.33, 0.53, 0.39)
      group.add(cam)
    }
    legRoller = createFoamRollerMesh(0.60, 0.060)
    group.add(legRoller)
  } else if (isRow || isFace) {
    for (let i = 0; i < 2; i++) movingHandles.push(segment(0.017, M.knurl))
    levers.push(segment(0.012, M.chrome))
    if (isFace) levers.push(segment(0.008, M.cable))
  } else {
    movingHandles.push(segment(0.016, M.knurl))
  }

  const cable = segment(0.0055, M.cable)
  const anchor = isRow ? V(0, 0.45, towerZ) : standing ? V(0, isCurl ? 0.25 : isFace ? 1.48 : 1.95, 0.48) : V(0, 1.95, 0.20)
  if (!isLeg && !isChest) createPulleyWheel(anchor, Math.PI / 2, 0.054, group)

  // Optional custom photo-reconstructed GLB override
  if (GLB_EQUIPMENT_OVERRIDES[id]) {
    new GLTFLoader().load(
      GLB_EQUIPMENT_OVERRIDES[id],
      (gltf) => {
        group.clear()
        const model = gltf.scene
        enableShadows(model)
        group.add(model)
      },
      undefined,
      () => {}
    )
  }

  return {
    group,
    update(state, k) {
      stack.position.y = 0.14 * (1 - k)
      const center = state.grips[0].clone().add(state.grips[1]).multiplyScalar(0.5)
      if (isChest) {
        const topH = id === 'machine-shoulder-press' ? 1.75 : 1.43
        for (let i = 0; i < 2; i++) {
          const p = state.grips[i]
          const s = i === 0 ? -1 : 1
          link(movingHandles[i], p.clone().add(V(0, -0.07, 0)), p.clone().add(V(0, 0.07, 0)))
          link(levers[i], V(s * 0.46, topH, -0.22), p)
        }
        link(cable, V(0.66, 1.92, towerZ), V(0.66, 0.72 + 0.14 * (1 - k), towerZ))
      } else if (isLeg) {
        const angle = 1.38 * (id === 'seated-leg-curl' ? k : 1 - k)
        const normal = id === 'seated-leg-curl' ? -1 : 1
        const roller = state.legs[-1].ankle
          .clone()
          .add(state.legs[1].ankle)
          .multiplyScalar(0.5)
          .add(V(0, 0.08 * Math.cos(angle) + normal * 0.065 * Math.sin(angle), -0.08 * Math.sin(angle) + normal * 0.065 * Math.cos(angle)))
        legRoller.position.copy(roller)
        for (let i = 0; i < 2; i++) {
          const s = i === 0 ? -1 : 1
          link(levers[i], state.legs[s].knee.clone().setX(s * 0.33), roller.clone().setX(s * 0.33))
        }
        link(cable, V(0.66, 1.92, towerZ), V(0.66, 0.72 + 0.14 * (1 - k), towerZ))
      } else if (isRow || isFace) {
        for (let i = 0; i < 2; i++) {
          const p = state.grips[i]
          link(movingHandles[i], p.clone().add(V(0, -0.07, 0)), p.clone().add(V(0, 0.07, 0)))
        }
        if (isFace) {
          center.z += 0.12
          link(levers[0], center, state.grips[0])
          link(levers[1], center, state.grips[1])
        } else {
          link(levers[0], state.grips[0], state.grips[1])
        }
        link(cable, center, anchor)
      } else {
        const span = id === 'lat-pulldown' ? 0.54 : 0.30
        link(movingHandles[0], center.clone().add(V(-span, 0, 0)), center.clone().add(V(span, 0, 0)))
        link(cable, center, anchor)
      }
    },
  }
}
