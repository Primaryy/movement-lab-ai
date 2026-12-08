import { EXERCISES } from './exercises.js'
import { PROGRAM_SECTIONS } from './pplPlan.js'

export const PLAN_STORAGE_KEY = 'movement_lab_custom_plan_v1'
export const PROFILE_STORAGE_KEY = 'movement_lab_user_profile_v1'
export const AI_CFG_STORAGE_KEY = 'movement_lab_ai_config_v1'
export const AI_KEY_SESSION_KEY = 'movement_lab_ai_key_session_v1'
export const WORKOUT_LOG_STORAGE_KEY = 'movement_lab_workout_log_v1'

export const DEFAULT_PROFILE = {
  gender: 'male',              // 'male' | 'female'
  age: 25,
  heightCm: 170,
  weightKg: 66,
  shoulderCm: 51,
  goal: 'hypertrophy',         // 'hypertrophy' | 'fat_loss' | 'strength'
  daysPerWeek: 3,              // 3 | 4 | 5
  level: 'intermediate',       // 'beginner' | 'intermediate' | 'advanced'
  equipmentAccess: 'full_gym', // 'full_gym' | 'dumbbells_only' | 'bodyweight'
  focusArea: 'upper_chest_delt', // 'balanced' | 'upper_chest_delt' | 'back_width' | 'arms' | 'legs'
}

const VALID_EX_IDS = new Set(EXERCISES.map((e) => e.id))

const DUMBBELL_ONLY_MAP = {
  'incline-dumbbell-press': ['incline-dumbbell-press', 'floor-press', 'incline-pushup'],
  bench: ['floor-press', 'incline-dumbbell-press', 'pushup'],
  'machine-chest-press': ['floor-press', 'incline-dumbbell-press', 'pushup'],
  'pec-deck-fly': ['floor-fly', 'pushup', 'close-pushup'],
  'cable-fly': ['floor-fly', 'pushup', 'close-pushup'],
  'seated-dumbbell-press': ['seated-dumbbell-press', 'dumbbell-press', 'front-raise'],
  'machine-shoulder-press': ['seated-dumbbell-press', 'dumbbell-press', 'front-raise'],
  press: ['dumbbell-press', 'seated-dumbbell-press', 'front-raise'],
  'cable-lateral-raise': ['lateral-raise', 'front-raise', 'reverse-fly'],
  'cable-pushdown': ['triceps-kickback', 'close-pushup', 'pushup'],
  'skull-crusher': ['triceps-kickback', 'close-pushup', 'pushup'],
  'lat-pulldown': ['dumbbell-row', 'pullup', 'reverse-fly'],
  'cable-row': ['dumbbell-row', 'reverse-fly', 'dumbbell-shrug'],
  row: ['dumbbell-row', 'reverse-fly', 'dumbbell-shrug'],
  'reverse-pec-deck': ['reverse-fly', 'dumbbell-row', 'lateral-raise'],
  'face-pull': ['reverse-fly', 'dumbbell-shrug', 'lateral-raise'],
  'preacher-curl': ['dumbbell-curl', 'hammer-curl', 'dumbbell-row'],
  curl: ['dumbbell-curl', 'hammer-curl', 'dumbbell-row'],
  'cable-curl': ['dumbbell-curl', 'hammer-curl', 'dumbbell-row'],
  squat: ['goblet-squat', 'dumbbell-split-squat', 'sumo-squat'],
  'hack-squat': ['goblet-squat', 'dumbbell-split-squat', 'bodyweight-squat'],
  'front-squat': ['goblet-squat', 'dumbbell-split-squat', 'bodyweight-squat'],
  'barbell-rdl': ['dumbbell-rdl', 'bridge', 'reverse-lunge'],
  'good-morning': ['dumbbell-rdl', 'bridge', 'bird-dog'],
  'sumo-deadlift': ['dumbbell-rdl', 'sumo-squat', 'goblet-squat'],
  'leg-press': ['dumbbell-split-squat', 'goblet-squat', 'reverse-lunge'],
  'leg-extension': ['goblet-squat', 'dumbbell-split-squat', 'split-squat'],
  'seated-leg-curl': ['dumbbell-rdl', 'bridge', 'reverse-lunge'],
  'seated-calf-raise': ['calf-raise', 'goblet-squat', 'split-squat'],
  'hanging-leg-raise': ['dead-bug', 'plank', 'mountain-climber'],
  'cable-crunch': ['dead-bug', 'plank', 'bird-dog'],
}

const BODYWEIGHT_MAP = {
  'incline-dumbbell-press': ['incline-pushup', 'pushup', 'close-pushup'],
  bench: ['pushup', 'close-pushup', 'incline-pushup'],
  'machine-chest-press': ['pushup', 'incline-pushup', 'knee-pushup'],
  'pec-deck-fly': ['pushup', 'close-pushup', 'incline-pushup'],
  'cable-fly': ['pushup', 'close-pushup', 'incline-pushup'],
  'floor-fly': ['pushup', 'close-pushup', 'incline-pushup'],
  'floor-press': ['pushup', 'close-pushup', 'knee-pushup'],
  'seated-dumbbell-press': ['high-plank', 'pushup', 'incline-pushup'],
  'machine-shoulder-press': ['high-plank', 'pushup', 'incline-pushup'],
  press: ['high-plank', 'pushup', 'incline-pushup'],
  'lateral-raise': ['bird-dog', 'high-plank', 'plank'],
  'cable-lateral-raise': ['bird-dog', 'high-plank', 'plank'],
  'cable-pushdown': ['close-pushup', 'pushup', 'high-plank'],
  'skull-crusher': ['close-pushup', 'pushup', 'high-plank'],
  'triceps-kickback': ['close-pushup', 'pushup', 'high-plank'],
  'lat-pulldown': ['pullup', 'bird-dog', 'plank'],
  'cable-row': ['pullup', 'bird-dog', 'plank'],
  row: ['pullup', 'bird-dog', 'plank'],
  'dumbbell-row': ['pullup', 'bird-dog', 'plank'],
  'reverse-pec-deck': ['bird-dog', 'high-plank', 'plank'],
  'face-pull': ['bird-dog', 'pullup', 'plank'],
  'reverse-fly': ['bird-dog', 'high-plank', 'plank'],
  'preacher-curl': ['pullup', 'high-plank', 'plank'],
  curl: ['pullup', 'high-plank', 'plank'],
  'dumbbell-curl': ['pullup', 'high-plank', 'plank'],
  'cable-curl': ['pullup', 'high-plank', 'plank'],
  'hammer-curl': ['pullup', 'high-plank', 'plank'],
  squat: ['bodyweight-squat', 'split-squat', 'sumo-squat'],
  'hack-squat': ['bodyweight-squat', 'split-squat', 'reverse-lunge'],
  'front-squat': ['bodyweight-squat', 'split-squat', 'sumo-squat'],
  'goblet-squat': ['bodyweight-squat', 'sumo-squat', 'split-squat'],
  'barbell-rdl': ['bridge', 'reverse-lunge', 'bird-dog'],
  'dumbbell-rdl': ['bridge', 'reverse-lunge', 'bird-dog'],
  'good-morning': ['bridge', 'bird-dog', 'plank'],
  'leg-press': ['split-squat', 'reverse-lunge', 'bodyweight-squat'],
  'dumbbell-split-squat': ['split-squat', 'reverse-lunge', 'bodyweight-squat'],
  'leg-extension': ['split-squat', 'bodyweight-squat', 'reverse-lunge'],
  'seated-leg-curl': ['bridge', 'reverse-lunge', 'bird-dog'],
  'seated-calf-raise': ['calf-raise', 'split-squat', 'bodyweight-squat'],
  'hanging-leg-raise': ['dead-bug', 'mountain-climber', 'plank'],
  'cable-crunch': ['dead-bug', 'plank', 'mountain-climber'],
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]))
}

function getExerciseTitle(id) {
  return EXERCISES.find((e) => e.id === id)?.title || id
}

export function parseSetCount(setsStr) {
  const m = String(setsStr || '').match(/(\d+)\s*组/)
  if (!m) return 3
  return Math.max(1, Math.min(8, Number(m[1]) || 3))
}

export function parseRestSeconds(restStr) {
  const s = String(restStr || '')
  const minMatch = s.match(/(\d+(?:\.\d+)?)\s*(?:[–\-~]\s*(\d+(?:\.\d+)?)\s*)?分钟/)
  if (minMatch) {
    const a = Number(minMatch[1])
    const b = minMatch[2] ? Number(minMatch[2]) : a
    return Math.round(((a + b) / 2) * 60)
  }
  const secMatch = s.match(/(\d+)\s*(?:[–\-~]\s*(\d+)\s*)?秒/)
  if (secMatch) {
    const a = Number(secMatch[1])
    const b = secMatch[2] ? Number(secMatch[2]) : a
    return Math.round((a + b) / 2)
  }
  return 90
}

function remapOptionsForAccess(options, access) {
  if (access === 'full_gym') return options
  const map = access === 'dumbbells_only' ? DUMBBELL_ONLY_MAP : BODYWEIGHT_MAP
  const baseId = options[0]?.exId
  const candidates = map[baseId]
  if (!candidates) return options
  const roles = ['主选', '平替1', '平替2']
  return candidates.slice(0, 3).map((exId, idx) => ({
    role: roles[idx] || `平替${idx}`,
    name: getExerciseTitle(exId),
    exId,
    note: `已按${access === 'dumbbells_only' ? '哑铃' : '徒手'}条件适配`,
  }))
}

function adjustSetVolume(setsStr, level, itemIdx) {
  if (level === 'beginner') {
    return setsStr.replace(/(\d+)(\s*组)/g, (_, n, unit) => `${Math.max(2, Number(n) - (Number(n) >= 4 ? 1 : 0))}${unit}`)
  }
  if (level === 'advanced' && itemIdx < 2) {
    return setsStr.replace(/(\d+)(\s*组)/g, (_, n, unit) => `${Math.min(5, Number(n) + 1)}${unit}`)
  }
  return setsStr
}

function adjustRepScheme(setsStr, restStr, goal, level = 'intermediate', itemIdx = 0) {
  let sets = adjustSetVolume(String(setsStr || '3组 × 8–12次'), level, itemIdx)
  let rest = String(restStr || '休 90 秒')
  if (goal === 'strength') {
    sets = sets
      .replace(/6–10次|8–10次|8–12次|10–12次/g, '5–6次')
      .replace(/10–15次|12–15次|8–15次/g, '8–10次')
    rest = rest
      .replace(/60–90\s*秒|60\s*秒/g, '90–120 秒')
      .replace(/2\.5–3\s*分钟|2–3\s*分钟/g, '3–4 分钟')
      .replace(/2\.5\s*分钟|2\s*分钟/g, '3 分钟')
  } else if (goal === 'fat_loss') {
    sets = sets
      .replace(/6–10次|8–10次/g, '10–12次')
      .replace(/8–12次|10–12次/g, '12–15次')
    rest = rest
      .replace(/2\.5–3\s*分钟|2–3\s*分钟|2\.5\s*分钟/g, '90 秒')
      .replace(/2\s*分钟/g, '60–90 秒')
  }
  return { sets, rest }
}

export function analyzeBodyMetrics(profile) {
  const gender = profile.gender === 'female' ? 'female' : 'male'
  const age = Math.max(14, Math.min(85, Number(profile.age) || 25))
  const h = Math.max(120, Math.min(230, Number(profile.heightCm) || 170))
  const w = Math.max(35, Math.min(180, Number(profile.weightKg) || 66))
  const sh = Math.max(30, Math.min(70, Number(profile.shoulderCm) || 51))
  const bmi = +(w / ((h / 100) ** 2)).toFixed(1)
  const bmr = Math.round(10 * w + 6.25 * h - 5 * age + (gender === 'female' ? -161 : 5))
  const activityMult = profile.daysPerWeek >= 5 ? 1.58 : profile.daysPerWeek === 4 ? 1.50 : 1.42
  const tdee = Math.round(bmr * activityMult)

  let calories = `${tdee} kcal`
  let proteinRange = `${Math.round(w * 1.6)}–${Math.round(w * 2.0)}g`
  let goalLabel = '干净增肌'
  if (profile.goal === 'hypertrophy') {
    calories = `${tdee + 200}–${tdee + 300} kcal`
    goalLabel = '增肌（轻度热量盈余 +200~300 kcal）'
  } else if (profile.goal === 'fat_loss') {
    const minCal = gender === 'female' ? 1200 : 1400
    calories = `${Math.max(minCal, tdee - 400)}–${Math.max(minCal + 100, tdee - 300)} kcal`
    proteinRange = `${Math.round(w * 1.8)}–${Math.round(w * 2.2)}g`
    goalLabel = '减脂保肌（热量缺口 -300~400 kcal）'
  } else {
    calories = `${tdee + 100}–${tdee + 200} kcal`
    goalLabel = '力量增长（神经募集 + 复合动作冲重）'
  }

  const shoulderRatio = sh / h
  const wideThreshold = gender === 'female' ? 0.255 : 0.285
  const notes = []
  if (shoulderRatio >= wideThreshold) {
    notes.push(`肩宽 ${sh}cm 相对身高 ${h}cm 属于宽肩骨架：推胸建议大臂内收 45°~60° 防肩峰代偿，优先做上斜推胸与中束侧平举打造立体肩背。`)
  } else {
    notes.push(`肩宽 ${sh}cm：可适当增加哑铃/绳索侧平举与高位下拉组数，视觉上拉宽肩背比例。`)
  }
  if (bmi < 19.5) {
    notes.push(`当前 BMI ${bmi} 偏瘦（BMR ${bmr} / TDEE ${tdee} kcal），训练日务必保证碳水摄入（练前练后主食），复合动作组休 2~3 分钟。`)
  } else if (bmi >= 25) {
    notes.push(`当前 BMI ${bmi}（BMR ${bmr} / TDEE ${tdee} kcal），建议保留大重量复合动作维持肌肉量，组休控制在 60~90 秒提升代谢消耗。`)
  } else {
    notes.push(`当前 BMI ${bmi} 处于标准范围（BMR ${bmr} / TDEE ${tdee} kcal），非常适合通过渐进超负荷稳步提高瘦体重。`)
  }
  if (profile.level === 'beginner') {
    notes.push('新手期已自动适度精简高组数动作容量；前 4~6 周建议每组保留 2 次余力（RIR 2），优先打牢轨迹与发力感。')
  } else if (profile.level === 'advanced') {
    notes.push('高阶训练已为主项复合动作增加额外工作组；建议每 4~6 周安排 1 周减载（Deload）防止中枢疲劳。')
  }

  return { bmi, bmr, tdee, calories, proteinRange, goalLabel, notes }
}

export function generateRuleBasedPlan(rawProfile = DEFAULT_PROFILE) {
  const profile = { ...DEFAULT_PROFILE, ...rawProfile }
  const metrics = analyzeBodyMetrics(profile)

  const useFourSplit = Number(profile.daysPerWeek) === 4
  const sourceSection = useFourSplit
    ? PROGRAM_SECTIONS.find((s) => s.id === 'split4')
    : PROGRAM_SECTIONS.find((s) => s.id === 'split3')

  let days = sourceSection.days.map((d) => ({
    ...d,
    items: d.items.map((item, idx) => {
      const adj = adjustRepScheme(item.sets, item.rest, profile.goal, profile.level, idx)
      return {
        ...item,
        sets: adj.sets,
        rest: adj.rest,
        options: remapOptionsForAccess(item.options, profile.equipmentAccess),
      }
    }),
  }))

  if (Number(profile.daysPerWeek) >= 5) {
    const targeted = PROGRAM_SECTIONS.find((s) => s.id === 'targeted')
    const focusMap = {
      upper_chest_delt: ['chest-focus', 'shoulder-focus'],
      back_width: ['back-focus', 'arms-focus'],
      arms: ['arms-focus', 'shoulder-focus'],
      legs: ['legs-focus', 'core-focus'],
      balanced: ['shoulder-focus', 'core-focus'],
    }
    const pickIds = focusMap[profile.focusArea] || ['shoulder-focus', 'core-focus']
    const extraDays = targeted.days
      .filter((d) => pickIds.includes(d.id))
      .map((d, idx) => ({
        ...d,
        label: `Day ${days.length + idx + 1}：专项强化 · ${d.label}`,
        items: d.items.map((item, itemIdx) => {
          const adj = adjustRepScheme(item.sets, item.rest, profile.goal, profile.level, itemIdx)
          return {
            ...item,
            sets: adj.sets,
            rest: adj.rest,
            options: remapOptionsForAccess(item.options, profile.equipmentAccess),
          }
        }),
      }))
    days = [...days, ...extraDays]
  }

  return {
    source: 'local-engine',
    createdAt: new Date().toISOString(),
    title: `${profile.daysPerWeek}日${useFourSplit ? '四分化' : Number(profile.daysPerWeek) >= 5 ? '推拉腿+专项' : '三分化推拉腿'}个人计划`,
    profile,
    metrics,
    days,
  }
}

export function buildAIPrompt(profile) {
  const genderLabel = profile.gender === 'female' ? '女' : '男'
  const dict = EXERCISES.map((e) => `${e.id}(${e.title}/${e.equipment.join('+')})`).join(', ')
  return `你是一位专业体能与运动科学教练。请根据以下用户身体数据与条件，生成一套科学训练计划，并严格按 JSON 格式返回（不要输出多余解释）：

用户档案：
- 性别：${genderLabel}，年龄：${profile.age || 25} 岁
- 身高：${profile.heightCm} cm，体重：${profile.weightKg} kg，肩宽：${profile.shoulderCm} cm
- 训练目标：${profile.goal}（hypertrophy=增肌 / fat_loss=减脂 / strength=力量）
- 每周训练天数：${profile.daysPerWeek} 天
- 训练经验：${profile.level}（beginner=新手 / intermediate=进阶 / advanced=高阶）
- 可用器材：${profile.equipmentAccess}（full_gym=商业健身房全套 / dumbbells_only=仅哑铃 / bodyweight=居家徒手）
- 优先强化部位：${profile.focusArea}

要求：
1. 每个动作的 exId 必须严格从以下 ${EXERCISES.length} 个 3D 模型 ID 中挑选：
${dict}
2. 每个训练动作必须提供 1 个主选与 1~2 个平替（options 数组）。
3. 严格输出如下 JSON 结构：
{
  "title": "计划名称",
  "summary": "针对身体参数与目标的总体策略建议",
  "days": [
    {
      "id": "day1",
      "label": "Day 1：训练主题",
      "meta": "动作数·总组数·重点说明",
      "items": [
        {
          "title": "动作目标名称",
          "sets": "4组 × 8–10次",
          "rest": "休 2 分钟",
          "cue": "动作要点",
          "options": [
            { "role": "主选", "name": "中文动作名", "exId": "合法exId", "note": "说明" },
            { "role": "平替1", "name": "中文动作名", "exId": "合法exId", "note": "说明" }
          ]
        }
      ]
    }
  ]
}`
}

function extractJsonObject(raw) {
  const cleaned = String(raw || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim()
  try {
    return JSON.parse(cleaned)
  } catch {
    // Fallback: extract the first balanced {...} JSON object from prose/markdown output.
    const start = cleaned.indexOf('{')
    if (start < 0) throw new Error('未找到有效的 JSON 对象')
    let depth = 0
    let inStr = false
    let esc = false
    for (let i = start; i < cleaned.length; i++) {
      const ch = cleaned[i]
      if (inStr) {
        if (esc) esc = false
        else if (ch === '\\') esc = true
        else if (ch === '"') inStr = false
        continue
      }
      if (ch === '"') inStr = true
      else if (ch === '{') depth++
      else if (ch === '}') {
        depth--
        if (depth === 0) return JSON.parse(cleaned.slice(start, i + 1))
      }
    }
    throw new Error('JSON 括号未闭合，请检查内容是否被截断')
  }
}

export function findClosestExerciseId(rawId = '', rawName = '') {
  const idClean = String(rawId || '').trim().toLowerCase()
  if (VALID_EX_IDS.has(idClean)) return { exId: idClean, matched: true }

  const query = `${idClean} ${String(rawName || '').toLowerCase()}`.trim()
  if (!query) return { exId: 'bench', matched: false }

  const tokens = query.split(/[\s\-_/·、,，()（）]+/).filter((t) => t.length >= 2)
  const cjkChars = query.match(/[\u4e00-\u9fff]/g) || []
  const cjkBigrams = []
  for (let i = 0; i < cjkChars.length - 1; i++) cjkBigrams.push(cjkChars[i] + cjkChars[i + 1])

  let bestId = 'bench'
  let bestScore = -1
  for (const ex of EXERCISES) {
    const hay = [ex.id, ex.title, ex.english, ...ex.muscles, ...ex.equipment, ...(ex.keywords || [])]
      .join(' ')
      .toLowerCase()
    let score = 0
    if (idClean && (ex.id.includes(idClean) || idClean.includes(ex.id))) score += 12
    for (const tok of tokens) {
      if (ex.id.includes(tok)) score += 6
      else if (hay.includes(tok)) score += 3
    }
    for (const bg of cjkBigrams) {
      if (ex.title.includes(bg)) score += 4
      else if (hay.includes(bg)) score += 2
    }
    if (score > bestScore) {
      bestScore = score
      bestId = ex.id
    }
  }
  return { exId: bestId, matched: false }
}

export function parseAndValidateAIPlan(rawJsonText, profile) {
  const parsed = extractJsonObject(rawJsonText)
  if (!parsed || !Array.isArray(parsed.days) || !parsed.days.length) {
    throw new Error('JSON 中缺少有效的 days 数组')
  }
  const metrics = analyzeBodyMetrics(profile)
  if (parsed.summary) metrics.notes = [String(parsed.summary), ...metrics.notes]

  let autoMatchedCount = 0
  const sanitizedDays = parsed.days.map((d, di) => ({
    id: String(d.id || `day-${di + 1}`),
    label: String(d.label || `Day ${di + 1}`),
    meta: String(d.meta || 'AI 个性化编排'),
    items: (Array.isArray(d.items) ? d.items : []).map((item) => ({
      title: String(item.title || '训练动作'),
      sets: String(item.sets || '3组 × 8–12次'),
      rest: String(item.rest || '休 90 秒'),
      cue: String(item.cue || '保持核心稳定，控制离心下放。'),
      options: (Array.isArray(item.options) && item.options.length ? item.options : [{ role: '主选', name: item.title, exId: item.exId }]).map((opt, oi) => {
        const res = findClosestExerciseId(opt.exId, `${opt.name || ''} ${item.title || ''}`)
        if (!res.matched) autoMatchedCount++
        return {
          role: String(opt.role || (oi === 0 ? '主选' : `平替${oi}`)),
          name: String(opt.name || getExerciseTitle(res.exId)),
          exId: res.exId,
          note: res.matched
            ? String(opt.note || `3D模型: ${getExerciseTitle(res.exId)}`)
            : `已智能匹配 3D 模型: ${getExerciseTitle(res.exId)}`,
        }
      }),
    })),
  }))

  return {
    source: 'ai-custom',
    autoMatchedCount,
    createdAt: new Date().toISOString(),
    title: String(parsed.title || 'AI 个性化定制训练计划'),
    profile: { ...DEFAULT_PROFILE, ...profile },
    metrics,
    days: sanitizedDays,
  }
}

export async function callExternalAIPlan(profile, aiConfig, { timeoutMs = 45000 } = {}) {
  const endpoint = (aiConfig.endpoint || '').trim()
  const apiKey = (aiConfig.apiKey || '').trim()
  const model = (aiConfig.model || 'gpt-4o-mini').trim()
  if (!endpoint) {
    throw new Error('请填写 AI API Endpoint（或使用本地智能引擎 / 手动粘贴 AI JSON）')
  }
  let parsedUrl
  try {
    parsedUrl = new URL(endpoint)
  } catch {
    throw new Error('API Endpoint URL 格式无效，请填写完整的 http(s):// 地址')
  }
  if (!['https:', 'http:'].includes(parsedUrl.protocol)) {
    throw new Error('API Endpoint 仅支持 http:// 或 https:// 协议')
  }

  const url = endpoint.endsWith('/chat/completions')
    ? endpoint
    : `${endpoint.replace(/\/$/, '')}/chat/completions`

  const headers = { 'Content-Type': 'application/json' }
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`

  const doRequest = async (useJsonMode) => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const payload = {
        model,
        temperature: 0.4,
        messages: [
          { role: 'system', content: 'You are an expert strength and hypertrophy coach. Reply with valid JSON only.' },
          { role: 'user', content: buildAIPrompt(profile) },
        ],
      }
      if (useJsonMode) payload.response_format = { type: 'json_object' }
      return await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      })
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new Error(`AI 请求超时（${Math.round(timeoutMs / 1000)} 秒），请检查网络或接口响应速度`)
      }
      throw new Error('网络请求失败或被浏览器 CORS 拦截（建议使用同源代理，或点击「复制 AI Prompt」后粘贴返回 JSON）')
    } finally {
      clearTimeout(timer)
    }
  }

  let res = await doRequest(true)
  if (res.status === 400) {
    // Some OpenAI-compatible models/proxies reject response_format; retry once without it.
    res = await doRequest(false)
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`AI 接口请求失败 (${res.status}): ${text.slice(0, 160)}`)
  }
  const data = await res.json()
  const content = data?.choices?.[0]?.message?.content
  if (!content) throw new Error('AI 接口未返回有效内容')
  return parseAndValidateAIPlan(content, profile)
}

export function planToMarkdown(plan) {
  const genderText = plan.profile.gender === 'female' ? '女' : '男'
  const lines = [
    `# ${plan.title}`,
    `- 身体参数：${genderText} · ${plan.profile.age || 25}岁 · ${plan.profile.heightCm}cm · ${plan.profile.weightKg}kg · 肩宽 ${plan.profile.shoulderCm}cm（BMI ${plan.metrics.bmi}）`,
    `- 营养参考：热量 ${plan.metrics.calories} ｜ 蛋白质 ${plan.metrics.proteinRange}/天`,
    '',
  ]
  for (const day of plan.days) {
    lines.push(`## ${day.label}`, `> ${day.meta}`, '')
    day.items.forEach((it, idx) => {
      lines.push(`### ${idx + 1}. ${it.title}（${it.sets} · ${it.rest}）`)
      lines.push(`- 要点：${it.cue}`)
      it.options.forEach((o) => {
        lines.push(`  - **${o.role}**：${o.name}（3D ID: \`${o.exId}\`）`)
      })
      lines.push('')
    })
  }
  return lines.join('\n')
}
