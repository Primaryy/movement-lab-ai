import { Anatomy } from './anatomy.js'
import { startBenchPress } from './benchPress.js'
import { startStandingExercise } from './standingExercises.js'
import { resolveRoute } from './routes.js'

const exerciseId = resolveRoute(location.href, import.meta.env.BASE_URL).exercise?.id
document.body.classList.add('bench-mode')
window.speechSynthesis?.cancel()

const anatomy = new Anatomy(document.querySelector('#scene'), document.querySelector('#labels'))
window.anatomy = anatomy

function loadWithRetry(key) {
  return anatomy.loadLayer(key)
    .catch(() => new Promise((r) => setTimeout(r, 1200)).then(() => anatomy.loadLayer(key)))
}

;(async () => {
  // Load muscles FIRST so the 3D exercise opens ~40% faster without waiting for skeleton.glb
  await loadWithRetry('muscles').catch(() => {})
  if (exerciseId === 'bench') await startBenchPress(anatomy)
  else if (exerciseId) startStandingExercise(anatomy, exerciseId)

  // Quietly preload skeleton in the background and bind it to the existing rig when ready
  loadWithRetry('skeleton')
    .then(() => { anatomy._onSkeletonReady?.() })
    .catch(() => {})
})()

function loop() {
  if (!document.hidden) {
    anatomy.updateExercise?.()
    anatomy.update()
    anatomy.updateExerciseLabels?.()
  }
  requestAnimationFrame(loop)
}
loop()
