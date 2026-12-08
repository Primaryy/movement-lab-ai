import { localePath } from './localization.js'
import { escapeHtml } from './planEngine.js'
import { loadPlanExerciseContext } from './workoutSession.js'

/**
 * Renders a compact workout-plan context strip when an exercise page is opened
 * from a training plan card, enabling Prev/Next exercise navigation and preserving
 * the exact return tab/day hash.
 */
export function attachPlanContextBar(panel, exerciseId, locale = 'zh') {
  const ctx = loadPlanExerciseContext(exerciseId)
  if (!ctx) return null

  const cur = ctx.sequence[ctx.currentIndex]
  const prev = ctx.currentIndex > 0 ? ctx.sequence[ctx.currentIndex - 1] : null
  const next = ctx.currentIndex < ctx.sequence.length - 1 ? ctx.sequence[ctx.currentIndex + 1] : null
  const h = escapeHtml
  const homeHref = `./${localePath('', locale)}${ctx.returnHash || ''}`

  // Also upgrade the default back button to return to the exact plan tab/day
  const backLink = panel.querySelector('.bench-back')
  if (backLink) {
    backLink.setAttribute('href', homeHref)
    backLink.textContent = '返回计划'
  }

  const bar = document.createElement('nav')
  bar.className = 'plan-context-bar'
  bar.setAttribute('aria-label', '训练计划导航')

  const prevHref = prev ? `./${localePath(`exercises/${prev.exId}/`, locale)}` : ''
  const nextHref = next ? `./${localePath(`exercises/${next.exId}/`, locale)}` : ''

  bar.innerHTML = `
    <div class="plan-ctx-info">
      <span class="plan-ctx-day">${h(ctx.dayLabel || ctx.planTitle)}</span>
      <strong class="plan-ctx-sets">${h(cur.sets)} · ${h(cur.rest)}</strong>
      <span class="plan-ctx-step">${ctx.currentIndex + 1} / ${ctx.sequence.length}</span>
    </div>
    <div class="plan-ctx-nav">
      ${prev ? `<a class="plan-ctx-btn" href="${h(prevHref)}" title="${h(prev.title)}">‹ 上一个</a>` : '<span class="plan-ctx-btn disabled">‹ 上一个</span>'}
      ${next ? `<a class="plan-ctx-btn next" href="${h(nextHref)}" title="${h(next.title)}">下一个 ›</a>` : '<span class="plan-ctx-btn disabled">下一个 ›</span>'}
    </div>
  `
  panel.append(bar)
  return bar
}
