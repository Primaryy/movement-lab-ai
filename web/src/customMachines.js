import * as THREE from 'three'
import { V, solveJoint } from './standingPose.js'
import {
  getHardwareMaterials,
  createRoundedBeam,
  createLeatherPad,
  createBaseFoot,
  createPulleyWheel,
  createWeightStackTower,
  createOlympicPlate,
  createRealisticBarbell,
  createRealisticDumbbell,
} from './realisticHardware.js'

const UP_Y = new THREE.Vector3(0, 1, 0)
const X_AXIS = new THREE.Vector3(1, 0, 0)
const CURL_Q = new THREE.Quaternion().setFromAxisAngle(X_AXIS, -1.4)
const DB_ROT_Q = new THREE.Quaternion().setFromAxisAngle(UP_Y, Math.PI / 2)
const TMP_DIR = new THREE.Vector3()
const TMP_INV = new THREE.Matrix4()
const TMP_FOOT_Q = new THREE.Quaternion()
const REST_HIP = new THREE.Vector3(0, 0.85, -0.03)
const TMP_HIP_OFFSET = new THREE.Vector3()

export { CUSTOM_MACHINE_IDS, isCustomMachine, CUSTOM_MACHINES } from './customMachineMeta.js'

const lerp = (a, b, t) => a + (b - a) * t

export function createCustomEquipment(scene, id) {
  const M = getHardwareMaterials()
  const group = new THREE.Group()
  group.name = `equipment-${id}`
  scene.add(group)

  const seg = (r = 0.024, mat = M.frame, parent = group) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 20), mat)
    m.castShadow = true
    parent.add(m)
    return m
  }
  const link = (mesh, a, b) => {
    mesh.position.copy(a).add(b).multiplyScalar(0.5)
    mesh.scale.y = Math.max(0.01, a.distanceTo(b))
    TMP_DIR.subVectors(b, a).normalize()
    mesh.quaternion.setFromUnitVectors(UP_Y, TMP_DIR)
  }
  const rod = (a, b, r = 0.024, mat = M.frame) => {
    const m = seg(r, mat)
    link(m, V(...a), V(...b))
    return m
  }

  let extra = {}

  if (id === 'incline-dumbbell-press') {
    // 30° adjustable incline bench with ladder rail & rubber feet
    createLeatherPad([0.36, 0.075, 0.36], [0, 0.42, 0.12], group)
    createLeatherPad([0.34, 0.075, 0.78], [0, 0.61, -0.34], group, Math.PI / 6)
    createRoundedBeam([0.09, 0.40, 0.08], [0, 0.20, 0.16], M.frame, group, 0.008)
    createRoundedBeam([0.09, 0.56, 0.08], [0, 0.28, -0.45], M.frame, group, 0.008)
    createRoundedBeam([0.52, 0.04, 0.90], [0, 0.02, -0.14], M.frameDark, group, 0.01)
    createBaseFoot([-0.24, 0.016, 0.28], [0.10, 0.032, 0.12], group)
    createBaseFoot([0.24, 0.016, 0.28], [0.10, 0.032, 0.12], group)
    createBaseFoot([-0.24, 0.016, -0.56], [0.10, 0.032, 0.12], group)
    createBaseFoot([0.24, 0.016, -0.56], [0.10, 0.032, 0.12], group)
    const db0 = createRealisticDumbbell()
    const db1 = createRealisticDumbbell()
    group.add(db0, db1)
    extra.dbs = [db0, db1]
  } else if (id === 'skull-crusher') {
    createLeatherPad([0.34, 0.075, 1.25], [0, 0.42, -0.10], group)
    createRoundedBeam([0.09, 0.40, 0.08], [0, 0.20, 0.36], M.frame, group, 0.008)
    createRoundedBeam([0.09, 0.40, 0.08], [0, 0.20, -0.52], M.frame, group, 0.008)
    createRoundedBeam([0.52, 0.04, 1.10], [0, 0.02, -0.10], M.frameDark, group, 0.01)
    createBaseFoot([0, 0.016, 0.42], [0.54, 0.032, 0.12], group)
    createBaseFoot([0, 0.016, -0.60], [0.54, 0.032, 0.12], group)
    const bar = createRealisticBarbell(1.25, 0.115, true)
    group.add(bar)
    extra.bar = bar
  } else if (id === 'pec-deck-fly' || id === 'reverse-pec-deck') {
    createLeatherPad([0.44, 0.085, 0.38], [0, 0.44, 0.04], group)
    createRoundedBeam([0.08, 0.40, 0.08], [0, 0.22, 0.04], M.frame, group, 0.008)
    const backZ = id === 'pec-deck-fly' ? -0.16 : 0.18
    createLeatherPad([0.38, 0.64, 0.08], [0, 0.84, backZ], group)
    const towerZ = id === 'pec-deck-fly' ? -0.48 : 0.56
    const { stack } = createWeightStackTower(0, towerZ, group, { height: 1.90, width: 0.42, depth: 0.24 })
    createRoundedBeam([0.08, 0.06, Math.abs(towerZ - 0.04) + 0.3], [0, 0.03, towerZ * 0.5], M.frameDark, group, 0.008)
    // Overhead cam pivot turret
    const baseZ = id === 'pec-deck-fly' ? -0.18 : 0.16
    rod([0, 1.50, towerZ], [0, 1.50, baseZ], 0.03, M.frame)
    for (const sx of [-0.24, 0.24]) {
      const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.025, 24), M.chrome)
      cam.position.set(sx, 1.48, baseZ)
      group.add(cam)
    }
    extra.stack = stack
    extra.armL = seg(0.022, M.chrome)
    extra.armR = seg(0.022, M.chrome)
    extra.padL = seg(0.036, M.pad)
    extra.padR = seg(0.036, M.pad)
  } else if (id === 'cable-fly') {
    for (const sx of [-0.90, 0.90]) {
      createWeightStackTower(sx, -0.16, group, { height: 2.02, width: 0.36, depth: 0.22, plates: 10 })
      createPulleyWheel(V(sx, 1.52, -0.12), Math.PI / 2, 0.052, group)
    }
    createRoundedBeam([1.86, 0.065, 0.065], [0, 2.02, -0.16], M.frame, group, 0.008)
    extra.cables = [seg(0.0055, M.cable), seg(0.0055, M.cable)]
    extra.grips = [seg(0.016, M.knurl), seg(0.016, M.knurl)]
  } else if (id === 'cable-lateral-raise') {
    createWeightStackTower(-0.82, 0.06, group, { height: 1.98, width: 0.36, depth: 0.22, plates: 10 })
    createPulleyWheel(V(-0.78, 0.22, 0.06), Math.PI / 2, 0.048, group)
    extra.cable = seg(0.0055, M.cable)
    extra.grip = seg(0.016, M.knurl)
  } else if (id === 'leg-press') {
    // 45° commercial leg press with chrome guide rails & machined Olympic plates
    createLeatherPad([0.46, 0.08, 0.44], [0, 0.34, -0.22], group)
    createLeatherPad([0.44, 0.08, 0.78], [0, 0.50, -0.58], group, -0.42)
    createRoundedBeam([0.58, 0.05, 1.15], [0, 0.025, 0.20], M.frameDark, group, 0.01)
    for (const s of [-0.26, 0.26]) {
      rod([s, 0.25, -0.22], [s, 1.25, 0.78], 0.022, M.chrome)
      createRoundedBeam([0.055, 0.25, 0.055], [s, 0.125, -0.22], M.frame, group, 0.008)
      createRoundedBeam([0.055, 1.22, 0.055], [s, 0.61, 0.78], M.frame, group, 0.008)
      createBaseFoot([s, 0.016, 0.78], [0.14, 0.032, 0.16], group)
    }
    const sled = new THREE.Group()
    group.add(sled)
    const plate = createRoundedBeam([0.58, 0.44, 0.055], [0, 0, 0], M.rubber, sled, 0.01)
    plate.rotation.x = -Math.PI / 4
    // Steel sled carriage + weight horns
    for (const s of [-0.32, 0.32]) {
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 20), M.chrome)
      horn.rotation.z = Math.PI / 2
      horn.position.set(s * 0.9, 0.05, 0.12)
      sled.add(horn)
      const p1 = createOlympicPlate(0.18, 0.044, '#37e5c8')
      p1.position.set(s * 0.98, 0.05, 0.12)
      sled.add(p1)
      const p2 = createOlympicPlate(0.15, 0.036, '#3b82f6')
      p2.position.set(s * 1.14, 0.05, 0.12)
      sled.add(p2)
    }
    extra.sled = sled
  } else if (id === 'hack-squat') {
    const footplate = createRoundedBeam([0.64, 0.055, 0.48], [0, 0.16, 0.44], M.rubber, group, 0.01)
    footplate.rotation.x = -0.35
    createRoundedBeam([0.66, 0.045, 1.05], [0, 0.022, 0.02], M.frameDark, group, 0.01)
    for (const s of [-0.26, 0.26]) {
      rod([s, 0.15, 0.30], [s, 1.55, -0.45], 0.022, M.chrome)
      createRoundedBeam([0.06, 1.55, 0.06], [s, 0.77, -0.45], M.frame, group, 0.008)
    }
    const sled = new THREE.Group()
    group.add(sled)
    createLeatherPad([0.44, 0.78, 0.08], [0, 0, 0], sled, -0.45)
    for (const s of [-0.17, 0.17]) {
      createLeatherPad([0.12, 0.10, 0.26], [s, 0.32, 0.14], sled)
    }
    for (const s of [-0.28, 0.28]) {
      const p = createOlympicPlate(0.16, 0.04, '#37e5c8')
      p.position.set(s, 0.15, -0.08)
      sled.add(p)
    }
    extra.sled = sled
  } else if (id === 'preacher-curl') {
    createLeatherPad([0.40, 0.08, 0.38], [0, 0.48, -0.18], group)
    createRoundedBeam([0.08, 0.46, 0.08], [0, 0.24, -0.18], M.frame, group, 0.008)
    createLeatherPad([0.48, 0.08, 0.42], [0, 0.84, 0.22], group, 0.72)
    createRoundedBeam([0.08, 0.80, 0.08], [0, 0.40, 0.24], M.frame, group, 0.008)
    createRoundedBeam([0.48, 0.04, 0.78], [0, 0.02, 0.02], M.frameDark, group, 0.01)
    createBaseFoot([0, 0.016, 0.38], [0.50, 0.032, 0.12], group)
    createBaseFoot([0, 0.016, -0.34], [0.50, 0.032, 0.12], group)
    const bar = createRealisticBarbell(1.18, 0.11, true)
    group.add(bar)
    extra.bar = bar
  } else if (id === 'seated-calf-raise') {
    createLeatherPad([0.42, 0.08, 0.38], [0, 0.50, -0.10], group)
    createRoundedBeam([0.08, 0.48, 0.08], [0, 0.25, -0.10], M.frame, group, 0.008)
    createRoundedBeam([0.42, 0.06, 0.16], [0, 0.12, 0.30], M.rubber, group, 0.008)
    createRoundedBeam([0.08, 0.12, 0.08], [0, 0.06, 0.30], M.frame, group, 0.008)
    createRoundedBeam([0.52, 0.04, 0.80], [0, 0.02, 0.08], M.frameDark, group, 0.01)
    const lever = new THREE.Group()
    group.add(lever)
    createLeatherPad([0.44, 0.09, 0.16], [0, 0, 0], lever)
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 16), M.chrome)
    horn.position.set(0, 0.15, 0.10)
    lever.add(horn)
    const w = createOlympicPlate(0.15, 0.042, '#37e5c8')
    w.rotation.z = Math.PI / 2
    w.position.set(0, 0.14, 0.10)
    lever.add(w)
    extra.lever = lever
  } else if (id === 'hanging-leg-raise') {
    for (const s of [-1, 1]) {
      createRoundedBeam([0.065, 2.32, 0.065], [s * 0.62, 1.16, 0], M.frame, group, 0.008)
      createRoundedBeam([0.22, 0.05, 0.72], [s * 0.62, 0.025, 0], M.frameDark, group, 0.008)
      createBaseFoot([s * 0.62, 0.016, 0.32], [0.22, 0.032, 0.14], group)
      createBaseFoot([s * 0.62, 0.016, -0.32], [0.22, 0.032, 0.14], group)
    }
    rod([-0.62, 2.28, 0], [0.62, 2.28, 0], 0.019, M.knurl)
  } else if (id === 'cable-crunch') {
    createRoundedBeam([0.90, 0.02, 1.30], [0, 0.01, 0], M.rubber, group, 0.006)
    const { stack } = createWeightStackTower(0.76, 0.72, group, { height: 1.98, width: 0.36, depth: 0.22, plates: 10 })
    rod([0.76, 1.96, 0.72], [0, 1.96, 0.56], 0.024, M.frame)
    createPulleyWheel(V(0, 1.94, 0.56), Math.PI / 2, 0.052, group)
    extra.stack = stack
    extra.cable = seg(0.0055, M.cable)
    extra.ropeL = seg(0.015, M.rubber)
    extra.ropeR = seg(0.015, M.rubber)
  }

  return {
    group,
    update(state, k) {
      if (id === 'incline-dumbbell-press') {
        state.grips.forEach((p, i) => {
          extra.dbs[i].position.copy(p)
          extra.dbs[i].quaternion.copy(DB_ROT_Q)
        })
      } else if (id === 'skull-crusher' || id === 'preacher-curl') {
        const c = state.grips[0].clone().add(state.grips[1]).multiplyScalar(0.5)
        extra.bar.position.copy(c)
      } else if (id === 'pec-deck-fly' || id === 'reverse-pec-deck') {
        extra.stack.position.y = 0.12 * (1 - k)
        const baseY = 1.48
        const baseZ = id === 'pec-deck-fly' ? -0.18 : 0.16
        link(extra.armL, V(-0.24, baseY, baseZ), state.grips[0])
        link(extra.armR, V(0.24, baseY, baseZ), state.grips[1])
        link(extra.padL, state.grips[0].clone().add(V(0, -0.10, 0)), state.grips[0].clone().add(V(0, 0.10, 0)))
        link(extra.padR, state.grips[1].clone().add(V(0, -0.10, 0)), state.grips[1].clone().add(V(0, 0.10, 0)))
      } else if (id === 'cable-fly') {
        const anchors = [V(-0.90, 1.52, -0.12), V(0.90, 1.52, -0.12)]
        for (let i = 0; i < 2; i++) {
          link(extra.cables[i], anchors[i], state.grips[i])
          link(extra.grips[i], state.grips[i].clone().add(V(0, -0.06, 0)), state.grips[i].clone().add(V(0, 0.06, 0)))
        }
      } else if (id === 'cable-lateral-raise') {
        link(extra.cable, V(-0.78, 0.22, 0.06), state.grips[1])
        link(extra.grip, state.grips[1].clone().add(V(0, 0, -0.06)), state.grips[1].clone().add(V(0, 0, 0.06)))
      } else if (id === 'leg-press') {
        const centerFoot = state.legs[-1].ankle.clone().add(state.legs[1].ankle).multiplyScalar(0.5)
        extra.sled.position.copy(centerFoot).add(V(0, 0.14, 0.16))
      } else if (id === 'hack-squat') {
        extra.sled.position.copy(state.hip).add(V(0, 0.22, -0.16))
      } else if (id === 'seated-calf-raise') {
        const kneeMid = state.legs[-1].knee.clone().add(state.legs[1].knee).multiplyScalar(0.5)
        extra.lever.position.copy(kneeMid).add(V(0, 0.06, 0))
      } else if (id === 'cable-crunch') {
        extra.stack.position.y = 0.12 * k
        const c = state.grips[0].clone().add(state.grips[1]).multiplyScalar(0.5).add(V(0, 0.08, 0.06))
        link(extra.cable, V(0, 1.94, 0.56), c)
        link(extra.ropeL, c, state.grips[0])
        link(extra.ropeR, c, state.grips[1])
      }
    },
  }
}

export function poseCustomMachine(rig, root, id, k, equipment) {
  const j = rig.joints
  let hip = V(0, 0.85, -0.03)
  let tilt = 0

  if (id === 'incline-dumbbell-press') {
    hip = V(0, 0.50, 0.12)
    tilt = -Math.PI / 3
  } else if (id === 'skull-crusher') {
    hip = V(0, 0.49, 0.12)
    tilt = -Math.PI / 2
  } else if (id === 'pec-deck-fly') {
    hip = V(0, 0.53, -0.02)
  } else if (id === 'reverse-pec-deck') {
    hip = V(0, 0.53, 0.02)
    tilt = 0.08
  } else if (id === 'cable-fly') {
    hip = V(0, 0.84, 0.05)
    tilt = 0.15
  } else if (id === 'cable-lateral-raise') {
    hip = V(0.06, 0.85, 0)
  } else if (id === 'leg-press') {
    hip = V(0, 0.44, -0.22)
    tilt = -1.16
  } else if (id === 'hack-squat') {
    hip = V(0, 0.82 - 0.34 * k, 0.06 - 0.34 * k)
    tilt = -0.45
  } else if (id === 'preacher-curl') {
    hip = V(0, 0.56, -0.16)
    tilt = 0.22
  } else if (id === 'seated-calf-raise') {
    hip = V(0, 0.58, -0.10)
  } else if (id === 'hanging-leg-raise') {
    hip = V(0, 1.24, 0)
    tilt = -0.16 * (1 - k)
  } else if (id === 'cable-crunch') {
    hip = V(0, 0.50, -0.05)
    tilt = 0.15 + 0.88 * k
  }

  root.rotation.set(tilt, 0, 0)
  TMP_HIP_OFFSET.copy(REST_HIP).applyEuler(root.rotation)
  root.position.copy(hip).sub(TMP_HIP_OFFSET)
  root.updateMatrixWorld(true)

  TMP_INV.copy(root.matrixWorld).invert()
  const world = (p) => p.clone().applyMatrix4(root.matrixWorld)
  const local = (p) => p.clone().applyMatrix4(TMP_INV)

  const state = { hip, legs: {}, arms: {}, grips: [] }

  for (const s of [-1, 1]) {
    const hipLocal = j[`thigh${s}`].rest
    let ankle = V(s * 0.15, 0.075, 0.015)
    let legPole = V(s * 0.20, 0.50, 0.80)
    let kneeWorld = null
    let footAngle = 0

    if (id === 'incline-dumbbell-press' || id === 'skull-crusher') {
      ankle = V(s * 0.16, 0.075, 0.62)
      legPole = V(s * 0.16, 0.65, 0.58)
    } else if (id === 'pec-deck-fly' || id === 'reverse-pec-deck' || id === 'preacher-curl') {
      ankle = V(s * 0.15, 0.075, id === 'preacher-curl' ? 0.22 : 0.36)
      legPole = V(s * 0.16, 0.65, 0.50)
    } else if (id === 'cable-fly') {
      ankle = s === -1 ? V(-0.14, 0.075, -0.10) : V(0.14, 0.075, 0.24)
      legPole = V(s * 0.18, 0.50, 0.65)
    } else if (id === 'cable-lateral-raise') {
      ankle = V(0.06 + s * 0.15, 0.075, 0.015)
    } else if (id === 'leg-press') {
      const ext = 1 - k
      ankle = V(s * 0.14, 0.66 + 0.28 * ext, 0.26 + 0.28 * ext)
      legPole = V(s * 0.18, 1.12, -0.12)
      footAngle = -0.65
    } else if (id === 'hack-squat') {
      ankle = V(s * 0.16, 0.20, 0.44)
      legPole = V(s * 0.22, 0.65, 0.90)
      footAngle = -0.35
    } else if (id === 'seated-calf-raise') {
      const lift = 0.065 * (1 - k)
      kneeWorld = V(s * 0.14, 0.54 + lift, 0.30)
      ankle = V(s * 0.14, 0.17 + lift, 0.29)
      footAngle = 0.32 * (1 - k)
    } else if (id === 'hanging-leg-raise') {
      const raise = 1 - k
      ankle = V(s * 0.11, 0.48 + 0.74 * raise, -0.02 + 0.56 * raise)
      legPole = V(s * 0.12, 1.38, 0.78)
      footAngle = 0.4 * raise
    } else if (id === 'cable-crunch') {
      kneeWorld = V(s * 0.14, 0.09, 0.10)
      ankle = V(s * 0.14, 0.09, -0.26)
      footAngle = -1.2
    }

    const leg = kneeWorld
      ? { joint: local(kneeWorld), end: local(ankle) }
      : solveJoint(hipLocal, local(ankle), local(legPole), 0.421, 0.356)
    rig.aim(`thigh${s}`, `shin${s}`, hipLocal, leg.joint)
    rig.aim(`shin${s}`, `foot${s}`, leg.joint, leg.end)
    j[`foot${s}`].bone.position.copy(leg.end)
    TMP_FOOT_Q.setFromAxisAngle(X_AXIS, footAngle)
    j[`foot${s}`].bone.quaternion.copy(root.quaternion).invert().multiply(TMP_FOOT_Q)

    state.legs[s] = {
      knee: world(leg.joint),
      ankle: world(leg.end),
    }

    // Arm posing
    const shoulderLocal = j[`arm${s}`].rest
    const sw = world(shoulderLocal)
    let wristWorld, elbowWorld = null, armPole = V(s * 0.55, 1.0, -0.15), handDir = V(0, 0, 1)

    if (id === 'incline-dumbbell-press') {
      const press = 1 - k
      wristWorld = sw.clone().add(V(s * (0.08 - 0.10 * press), 0.16 + 0.34 * press, 0.04))
      armPole = sw.clone().add(V(s * 0.40, -0.10, 0.32))
      handDir = V(0, 1, 0)
    } else if (id === 'skull-crusher') {
      elbowWorld = sw.clone().add(V(0, 0.25, -0.08))
      const ang = lerp(0.15, 1.75, k)
      handDir = V(0, Math.cos(ang), -Math.sin(ang)).normalize()
      wristWorld = elbowWorld.clone().addScaledVector(handDir, 0.248)
    } else if (id === 'pec-deck-fly') {
      const ang = lerp(0.22, 1.35, k)
      elbowWorld = sw.clone().add(V(s * Math.sin(ang) * 0.26, -0.04, Math.cos(ang) * 0.26))
      wristWorld = elbowWorld.clone().add(V(s * Math.sin(ang - 0.3) * 0.14, 0.18, Math.cos(ang - 0.3) * 0.14))
      handDir = V(0, 1, 0)
    } else if (id === 'reverse-pec-deck') {
      const ang = lerp(0.22, 1.55, k)
      elbowWorld = sw.clone().add(V(s * Math.sin(ang) * 0.26, -0.02, Math.cos(ang) * 0.26))
      wristWorld = elbowWorld.clone().add(V(s * Math.sin(ang) * 0.22, 0.0, Math.cos(ang) * 0.22))
      handDir = V(0, 1, 0)
    } else if (id === 'cable-fly') {
      const squeeze = 1 - k
      wristWorld = sw.clone().add(V(s * (0.36 - 0.38 * squeeze), -0.18 - 0.12 * squeeze, 0.16 + 0.24 * squeeze))
      armPole = sw.clone().add(V(s * 0.55, 0.05, -0.22))
      handDir = V(-s * 0.5, 0, 1).normalize()
    } else if (id === 'cable-lateral-raise') {
      if (s === -1) {
        wristWorld = sw.clone().add(V(0.02, -0.34, 0.16))
        armPole = sw.clone().add(V(-0.35, -0.2, -0.2))
        handDir = V(0, -1, 0)
      } else {
        const lift = 1 - k
        const ang = lerp(0.15, 1.48, lift)
        elbowWorld = sw.clone().add(V(Math.sin(ang) * 0.28, -Math.cos(ang) * 0.28, 0.05))
        wristWorld = elbowWorld.clone().add(V(Math.sin(ang + 0.08) * 0.24, -Math.cos(ang + 0.08) * 0.24, 0.04))
        handDir = V(0, -1, 0)
      }
    } else if (id === 'leg-press' || id === 'hack-squat') {
      wristWorld = hip.clone().add(V(s * 0.24, id === 'hack-squat' ? 0.54 : 0.02, id === 'hack-squat' ? 0.14 : 0.08))
      armPole = sw.clone().add(V(s * 0.35, -0.2, -0.2))
      handDir = V(0, 1, 0)
    } else if (id === 'preacher-curl') {
      elbowWorld = V(s * 0.17, 0.87, 0.22)
      const ang = lerp(0.35, 2.05, 1 - k)
      handDir = V(0, -Math.cos(ang), Math.sin(ang)).normalize()
      wristWorld = elbowWorld.clone().addScaledVector(handDir, 0.248)
    } else if (id === 'seated-calf-raise') {
      wristWorld = state.legs[s].knee.clone().add(V(0, 0.08, 0.02))
      armPole = sw.clone().add(V(s * 0.35, -0.15, -0.2))
      handDir = V(0, -1, 0)
    } else if (id === 'hanging-leg-raise') {
      wristWorld = V(s * 0.30, 2.24, 0)
      armPole = sw.clone().add(V(s * 0.45, 0.2, -0.1))
      handDir = V(0, 1, 0)
    } else if (id === 'cable-crunch') {
      wristWorld = world(j.head.rest).add(V(s * 0.12, 0.02, 0.08))
      armPole = sw.clone().add(V(s * 0.35, -0.1, 0.35))
      handDir = V(0, 1, 0)
    }

    const arm = elbowWorld
      ? { joint: local(elbowWorld), end: local(wristWorld) }
      : solveJoint(shoulderLocal, local(wristWorld), local(armPole), 0.29, 0.248)
    rig.aim(`arm${s}`, `forearm${s}`, shoulderLocal, arm.joint)
    rig.aim(`forearm${s}`, `hand${s}`, arm.joint, arm.end)

    const hand = j[`hand${s}`]
    const dirLocal = handDir.clone().transformDirection(TMP_INV)
    hand.bone.position.copy(arm.end)
    hand.bone.quaternion.setFromUnitVectors(V(s * 0.02, -0.09, 0.015).normalize(), dirLocal)
    const finger = j[`fingers${s}`]
    const tip = j[`tips${s}`]
    finger.bone.position.copy(finger.rest).sub(hand.rest).applyQuaternion(hand.bone.quaternion).add(arm.end)
    finger.bone.quaternion.copy(hand.bone.quaternion).multiply(CURL_Q)
    tip.bone.position.copy(tip.rest).sub(finger.rest).applyQuaternion(finger.bone.quaternion).add(finger.bone.position)
    tip.bone.quaternion.copy(finger.bone.quaternion).multiply(CURL_Q)

    state.arms[s] = { wrist: world(arm.end), handDir }
    state.grips.push(world(arm.end).addScaledVector(handDir, 0.05))
  }

  root.updateMatrixWorld(true)
  equipment.update(state, k)
}
