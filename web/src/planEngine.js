import { EXERCISES } from './exercises.js'
import { PROGRAM_SECTIONS } from './pplPlan.js'

export const PLAN_STORAGE_KEY = 'movement_lab_custom_plan_v1'
export const PROFILE_STORAGE_KEY = 'movement_lab_user_profile_v1'
export const AI_CFG_STORAGE_KEY = 'movement_lab_ai_config_v1'

export const DEFAULT_PROFILE = {
  heightCm: 170,
  weightKg: 66,
  shoulderCm: 51,
  goal: 'hypertrophy',       // 'hypertrophy' | 'fat_loss' | 'strength'
  daysPerWeek: 3,            // 3 | 4 | 5
  level: 'intermediate',     // 'beginner' | 'intermediate' | 'advanced'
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

function getExerciseTitle(id) {
  return EXERCISES.find((e) => e.id === id)?.title || id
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

function adjustRepScheme(setsStr, restStr, goal) {
  if (goal === 'strength') {
    return {
      sets: setsStr.replace(/8–12次|8–10次|10–12次/, '5–6次').replace(/12–15次/, '8–10次'),
      rest: restStr.replace(/60–90 秒|60 秒/, '90–120 秒').replace(/2 分钟/, '3 分钟'),
    }
  }
  if (goal === 'fat_loss') {
    return {
      sets: setsStr.replace(/6–10次|8–10次/, '10–12次').replace(/8–12次/, '12–15次'),
      rest: restStr.replace(/2–3 分钟|2\.5–3 分钟/, '90 秒').replace(/2 分钟/, '60–90 秒'),
    }
  }
  return { sets: setsStr, rest: restStr }
}

export function analyzeBodyMetrics(profile) {
  const h = Math.max(120, Math.min(230, Number(profile.heightCm) || 170))
  const w = Math.max(35, Math.min(180, Number(profile.weightKg) || 66))
  const sh = Math.max(30, Math.min(70, Number(profile.shoulderCm) || 51))
  const bmi = +(w / ((h / 100) ** 2)).toFixed(1)
  const bmr = Math.round(10 * w + 6.25 * h - 5 * 25 + 5)
  const activityMult = profile.daysPerWeek >= 5 ? 1.58 : profile.daysPerWeek === 4 ? 1.50 : 1.42
  const tdee = Math.round(bmr * activityMult)

  let calories = tdee
  let proteinRange = `${Math.round(w * 1.6)}–${Math.round(w * 2.0)}g`
  let goalLabel = '干净增肌'
  if (profile.goal === 'hypertrophy') {
    calories = `${tdee + 200}–${tdee + 300} kcal`
    goalLabel = '增肌（轻度热量盈余 +200~300 kcal）'
  } else if (profile.goal === 'fat_loss') {
    calories = `${Math.max(1400, tdee - 400)}–${Math.max(1500, tdee - 300)} kcal`
    proteinRange = `${Math.round(w * 1.8)}–${Math.round(w * 2.2)}g`
    goalLabel = '减脂保肌（热量缺口 -300~400 kcal）'
  } else {
    calories = `${tdee + 100}–${tdee + 200} kcal`
    goalLabel = '力量增长（神经募集 + 复合动作冲重）'
  }

  const shoulderRatio = sh / h
  const notes = []
  if (shoulderRatio >= 0.285) {
    notes.push(`肩宽 ${sh}cm 相对身高 ${h}cm 属于宽肩骨架：推胸建议大臂内收 45°~60° 防肩峰代偿，优先做上斜推胸与中束侧平举打造立体倒三角。`)
  } else {
    notes.push(`肩宽 ${sh}cm：可适当增加哑铃/绳索侧平举与高位下拉组数，视觉上拉宽肩背比例。`)
  }
  if (bmi < 19.5) {
    notes.push(`当前 BMI ${bmi} 偏瘦，训练日务必保证碳水摄入（练前练后主食），复合动作控制组间休息 2~3 分钟。`)
  } else if (bmi >= 25) {
    notes.push(`当前 BMI ${bmi}，建议保留大重量复合动作维持肌肉量，组休控制在 60~90 秒提升代谢消耗。`)
  } else {
    notes.push(`当前 BMI ${bmi} 处于标准范围，非常适合通过渐进超负荷稳步提高瘦体重。`)
  }
  if (profile.level === 'beginner') {
    notes.push('新手期前 4~6 周建议每组保留 2 次余力（RIR 2），优先把动作轨迹和发力感打扎实。')
  }

  return { bmi, tdee, calories, proteinRange, goalLabel, notes }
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
    items: d.items.map((item) => {
      const adj = adjustRepScheme(item.sets, item.rest, profile.goal)
      return {
        ...item,
        sets: adj.sets,
        rest: adj.rest,
        options: remapOptionsForAccess(item.options, profile.equipmentAccess),
      }
    }),
  }))

  // If 5 days/week, add an extra targeted specialization day based on focusArea
  if (Number(profile.daysPerWeek) >= 5) {
    const targeted = PROGRAM_SECTIONS.find((s) => s.id === 'targeted')
    const focusMap = {
      upper_chest_delt: ['chest-focus', 'shoulder-focus'],
      back_width: ['back-focus'],
      arms: ['arms-focus'],
      legs: ['legs-focus'],
      balanced: ['shoulder-focus'],
    }
    const pickIds = focusMap[profile.focusArea] || ['shoulder-focus']
    const extraDays = targeted.days
      .filter((d) => pickIds.includes(d.id))
      .map((d, idx) => ({
        ...d,
        label: `Day ${days.length + idx + 1}：专项强化 · ${d.label}`,
        items: d.items.map((item) => {
          const adj = adjustRepScheme(item.sets, item.rest, profile.goal)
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
  const dict = EXERCISES.map((e) => `${e.id}(${e.title}/${e.equipment.join('+')})`).join(', ')
  return `你是一位专业体能与运动科学教练。请根据以下用户身体数据与条件，生成一套科学训练计划，并严格按 JSON 格式返回（不要输出多余解释）：

用户档案：
- 身高：${profile.heightCm} cm，体重：${profile.weightKg} kg，肩宽：${profile.shoulderCm} cm
- 训练目标：${profile.goal}（hypertrophy=增肌 / fat_loss=减脂 / strength=力量）
- 每周训练天数：${profile.daysPerWeek} 天
- 训练经验：${profile.level}
- 可用器材：${profile.equipmentAccess}（full_gym=商业健身房全套 / dumbbells_only=仅哑铃 / bodyweight=居家徒手）
- 优先强化部位：${profile.focusArea}

要求：
1. 每个动作的 exId 必须严格从以下 62 个 3D 模型 ID 中挑选：
${dict}
2. 每个训练动作必须提供 1 个主选与 1~2 个平替（options 数组）。
3. 严格输出如下 JSON 结构：
{
  "title": "计划名称",
  "summary": "针对身高体重肩宽的总体策略建议",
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

export function parseAndValidateAIPlan(rawJsonText, profile) {
  const cleaned = String(rawJsonText || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim()
  const parsed = JSON.parse(cleaned)
  if (!parsed || !Array.isArray(parsed.days) || !parsed.days.length) {
    throw new Error('JSON 中缺少有效的 days 数组')
  }
  const metrics = analyzeBodyMetrics(profile)
  if (parsed.summary) metrics.notes = [parsed.summary, ...metrics.notes]

  const sanitizedDays = parsed.days.map((d, di) => ({
    id: d.id || `day-${di + 1}`,
    label: d.label || `Day ${di + 1}`,
    meta: d.meta || 'AI 个性化编排',
    items: (d.items || []).map((item) => ({
      title: item.title || '训练动作',
      sets: item.sets || '3组 × 8–12次',
      rest: item.rest || '休 90 秒',
      cue: item.cue || '保持核心稳定，控制离心下放。',
      options: (item.options || []).map((opt, oi) => {
        const safeId = VALID_EX_IDS.has(opt.exId) ? opt.exId : 'bench'
        return {
          role: opt.role || (oi === 0 ? '主选' : `平替${oi}`),
          name: opt.name || getExerciseTitle(safeId),
          exId: safeId,
          note: VALID_EX_IDS.has(opt.exId)
            ? (opt.note || `3D模型: ${getExerciseTitle(safeId)}`)
            : `已自动匹配 3D 模型: ${getExerciseTitle(safeId)}`,
        }
      }),
    })),
  }))

  return {
    source: 'ai-custom',
    createdAt: new Date().toISOString(),
    title: parsed.title || 'AI 个性化定制训练计划',
    profile,
    metrics,
    days: sanitizedDays,
  }
}

export async function callExternalAIPlan(profile, aiConfig) {
  const endpoint = (aiConfig.endpoint || '').trim()
  const apiKey = (aiConfig.apiKey || '').trim()
  const model = (aiConfig.model || 'gpt-4o-mini').trim()
  if (!endpoint || !apiKey) {
    throw new Error('请填写 AI API Endpoint 和 API Key（或使用本地智能引擎 / 手动粘贴 AI JSON）')
  }
  const url = endpoint.endsWith('/chat/completions') ? endpoint : `${endpoint.replace(/\/$/, '')}/chat/completions`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      messages: [
        { role: 'system', content: 'You are an expert strength and hypertrophy coach. Reply with valid JSON only.' },
        { role: 'user', content: buildAIPrompt(profile) },
      ],
    }),
  })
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
  const lines = [
    `# ${plan.title}`,
    `- 身体参数：${plan.profile.heightCm}cm · ${plan.profile.weightKg}kg · 肩宽 ${plan.profile.shoulderCm}cm（BMI ${plan.metrics.bmi}）`,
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
