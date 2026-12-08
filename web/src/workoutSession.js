import { WORKOUT_LOG_STORAGE_KEY } from './planEngine.js'

const NAV_STATE_KEY = 'movement_lab_hub_state_v1'
const ACTIVE_CONTEXT_KEY = 'movement_lab_active_plan_ctx_v1'

export function loadHubState() {
  try {
    const hash = new URLSearchParams(location.hash.replace(/^#/, ''))
    const hashHub = hash.get('hub')
    const hashDay = hash.get('day')
    if (hashHub) {
      return {
        hub: hashHub,
        dayIdx: Math.max(0, Number(hashDay) || 0),
      }
    }
    const raw = sessionStorage.getItem(NAV_STATE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        hub: parsed.hub || 'ai',
        dayIdx: Math.max(0, Number(parsed.dayIdx) || 0),
      }
    }
  } catch {}
  return { hub: 'ai', dayIdx: 0 }
}

export function saveHubState(hub, dayIdx = 0) {
  try {
    sessionStorage.setItem(NAV_STATE_KEY, JSON.stringify({ hub, dayIdx }))
    const nextHash = `#hub=${encodeURIComponent(hub)}&day=${dayIdx}`
    if (location.hash !== nextHash) {
      history.replaceState(null, '', `${location.pathname}${location.search}${nextHash}`)
    }
  } catch {}
}

export function savePlanExerciseContext(ctx) {
  try {
    sessionStorage.setItem(ACTIVE_CONTEXT_KEY, JSON.stringify({ ...ctx, savedAt: Date.now() }))
  } catch {}
}

export function loadPlanExerciseContext(currentExId) {
  try {
    const raw = sessionStorage.getItem(ACTIVE_CONTEXT_KEY)
    if (!raw) return null
    const ctx = JSON.parse(raw)
    if (!ctx || !Array.isArray(ctx.sequence) || !ctx.sequence.length) return null
    // Expire context after 6 hours so unrelated visits stay clean
    if (Date.now() - (ctx.savedAt || 0) > 6 * 3600 * 1000) return null
    const idx = ctx.sequence.findIndex((s) => s.exId === currentExId)
    if (idx < 0) return null
    return { ...ctx, currentIndex: idx }
  } catch {
    return null
  }
}

export function loadWorkoutLog() {
  try {
    const raw = localStorage.getItem(WORKOUT_LOG_STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function saveWorkoutLog(log) {
  try {
    localStorage.setItem(WORKOUT_LOG_STORAGE_KEY, JSON.stringify(log))
  } catch {}
}

export function playTimerBeep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const now = ctx.currentTime
    for (let i = 0; i < 2; i++) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = i === 0 ? 880 : 1174.66
      gain.gain.setValueAtTime(0.0001, now + i * 0.18)
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.18 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.18 + 0.16)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.18)
      osc.stop(now + i * 0.18 + 0.17)
    }
    setTimeout(() => ctx.close().catch(() => {}), 500)
  } catch {}
}
