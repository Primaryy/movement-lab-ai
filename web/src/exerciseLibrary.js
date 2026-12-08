import { localizedExercise, term } from './localization.js'
import { EXERCISES, CATEGORIES, filterExercises } from './exercises.js'
import { PROGRAM_SECTIONS, EQUIPMENT_FILTERS, getEquipmentGroup } from './pplPlan.js'
import {
  DEFAULT_PROFILE,
  PLAN_STORAGE_KEY,
  PROFILE_STORAGE_KEY,
  AI_CFG_STORAGE_KEY,
  AI_KEY_SESSION_KEY,
  escapeHtml,
  parseSetCount,
  parseRestSeconds,
  generateRuleBasedPlan,
  buildAIPrompt,
  parseAndValidateAIPlan,
  callExternalAIPlan,
  planToMarkdown,
} from './planEngine.js'
import {
  loadHubState,
  saveHubState,
  savePlanExerciseContext,
  loadWorkoutLog,
  saveWorkoutLog,
  playTimerBeep,
} from './workoutSession.js'
import './exerciseLibrary.css'

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function saveJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)) } catch {}
}

function loadSessionKey() {
  try { return sessionStorage.getItem(AI_KEY_SESSION_KEY) || '' } catch { return '' }
}

function saveSessionKey(key) {
  try {
    if (key) sessionStorage.setItem(AI_KEY_SESSION_KEY, key)
    else sessionStorage.removeItem(AI_KEY_SESSION_KEY)
  } catch {}
}

function formatSec(total) {
  const s = Math.max(0, Math.round(total))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

export function renderExerciseLibrary(locale = 'zh') {
  const catalogue = EXERCISES.map((e) => ({
    ...localizedExercise(e, locale),
    equipGroup: getEquipmentGroup(e.equipment),
    keywords: [...e.keywords, e.title, ...e.muscles, ...e.equipment],
  }))
  const catalogueById = new Map(catalogue.map((e) => [e.id, e]))
  const categories = CATEGORIES.map((c) => ({ ...c, label: term(c.label, locale) }))

  let profile = { ...DEFAULT_PROFILE, ...loadJson(PROFILE_STORAGE_KEY, {}) }
  let customPlan = loadJson(PLAN_STORAGE_KEY, null) || generateRuleBasedPlan(profile)

  // Migrate legacy localStorage apiKey out to sessionStorage so secrets are never persisted across sessions
  const storedCfg = loadJson(AI_CFG_STORAGE_KEY, { endpoint: '', model: 'gpt-4o-mini' })
  let sessionApiKey = loadSessionKey()
  if (storedCfg && storedCfg.apiKey) {
    if (!sessionApiKey) {
      sessionApiKey = String(storedCfg.apiKey)
      saveSessionKey(sessionApiKey)
    }
    saveJson(AI_CFG_STORAGE_KEY, { endpoint: storedCfg.endpoint || '', model: storedCfg.model || 'gpt-4o-mini' })
  }
  let aiConfig = {
    endpoint: storedCfg?.endpoint || '',
    model: storedCfg?.model || 'gpt-4o-mini',
    apiKey: sessionApiKey,
  }

  let workoutLog = loadWorkoutLog()

  const h = escapeHtml
  const validHubs = new Set(['ai', 'split3', 'split4', 'targeted', 'library'])
  const initialNav = loadHubState()
  let activeHub = validHubs.has(initialNav.hub) ? initialNav.hub : 'ai'
  let activeDayIdx = initialNav.dayIdx || 0

  document.body.className = 'library-page'
  document.body.innerHTML = `<div class="library-shell">
    <header class="library-header">
      <a class="library-logo" href="./" aria-label="Movement Lab 动作库首页">
        <span class="library-logo-mark">M<span>↗</span></span>
        <span>MOVEMENT <b>LAB</b><small>3D 健身动作指导 · AI 计划引擎</small></span>
      </a>
      <nav aria-label="网站导航">
        <a href="./" aria-current="page">计划与动作库</a>
        <a href="./anatomy/">3D 人体图谱 <span>↗</span></a>
      </nav>
    </header>
    <main>
      <section class="library-hero">
        <div class="library-eyebrow"><i></i> 3D FITNESS COACHING &amp; AI PLAN SYSTEM</div>
        <h1 aria-label="3D 健身动作指导与智能计划平台">每一个动作，<br>都看得更清楚<span>。</span></h1>
        <p>面向训练者与未来 AI 教练的 3D 动作指导站：覆盖 ${EXERCISES.length} 个真实三维解剖动作与健身房器材，<br>支持按个人身体数据生成分化计划、打卡计时与平替器材对比，并预留标准 AI 接口。</p>
        <div class="library-stats">
          <b>${EXERCISES.length.toString().padStart(2, '0')}</b><span>个 3D 动作模型</span><i></i>
          <span>AI 个人定制引擎</span><i></i>
          <span>三分化 / 四分化 / 专项</span><i></i>
          <span>${EXERCISES.length} 项标准 JSON ID</span>
        </div>
        <div class="hero-orbit" aria-hidden="true"><span></span><span></span><b>MOVE<br><em>WITH</em><br>CLARITY.</b></div>
      </section>

      <!-- Top-level 栏目导航 -->
      <section class="hub-nav-wrap" aria-label="网站栏目切换">
        <div class="hub-tabs hub-tabs-5" role="tablist">
          <button type="button" class="hub-tab" data-hub="ai" aria-selected="${activeHub === 'ai'}">
            <span class="hub-kicker">01 · AI 定制中心</span>
            <strong>个人身体评测与开方</strong>
          </button>
          <button type="button" class="hub-tab" data-hub="split3" aria-selected="${activeHub === 'split3'}">
            <span class="hub-kicker">02 · 三分化增肌</span>
            <strong>推 / 拉 / 腿计划</strong>
          </button>
          <button type="button" class="hub-tab" data-hub="split4" aria-selected="${activeHub === 'split4'}">
            <span class="hub-kicker">03 · 四分化进阶</span>
            <strong>胸三头 / 背二头 / 肩腹 / 腿</strong>
          </button>
          <button type="button" class="hub-tab" data-hub="targeted" aria-selected="${activeHub === 'targeted'}">
            <span class="hub-kicker">04 · 部位针对性</span>
            <strong>6 大肌群专项突破</strong>
          </button>
          <button type="button" class="hub-tab" data-hub="library" aria-selected="${activeHub === 'library'}">
            <span class="hub-kicker">05 · 全器材动作库</span>
            <strong>全部 ${EXERCISES.length} 个 3D 模型</strong>
          </button>
        </div>
      </section>

      <!-- AI Personalized Plan Builder -->
      <section class="ai-section" id="ai-panel" aria-labelledby="ai-title">
        <div class="ai-layout">
          <form class="ai-form" id="ai-profile-form">
            <div class="ai-form-head">
              <div>
                <span class="library-eyebrow"><i></i> PERSONAL PROFILE &amp; AI PRESCRIPTION</span>
                <h2 id="ai-title">个人身体参数与训练需求</h2>
              </div>
              <span class="ai-badge" id="ai-source-badge">本地智能引擎</span>
            </div>

            <div class="ai-fields-grid ai-fields-grid-5">
              <label>性别
                <select name="gender">
                  <option value="male" ${profile.gender !== 'female' ? 'selected' : ''}>男</option>
                  <option value="female" ${profile.gender === 'female' ? 'selected' : ''}>女</option>
                </select>
              </label>
              <label>年龄<input type="number" name="age" min="14" max="85" value="${h(profile.age || 25)}" required /></label>
              <label>身高 (cm)<input type="number" name="heightCm" min="120" max="230" value="${h(profile.heightCm)}" required /></label>
              <label>体重 (kg)<input type="number" name="weightKg" min="35" max="180" value="${h(profile.weightKg)}" required /></label>
              <label>肩宽 (cm)<input type="number" name="shoulderCm" min="30" max="70" value="${h(profile.shoulderCm)}" required /></label>
              <label>训练目标
                <select name="goal">
                  <option value="hypertrophy" ${profile.goal === 'hypertrophy' ? 'selected' : ''}>增肌（肌肥大）</option>
                  <option value="fat_loss" ${profile.goal === 'fat_loss' ? 'selected' : ''}>减脂塑形（保肌）</option>
                  <option value="strength" ${profile.goal === 'strength' ? 'selected' : ''}>力量增长</option>
                </select>
              </label>
              <label>每周训练天数
                <select name="daysPerWeek">
                  <option value="3" ${Number(profile.daysPerWeek) === 3 ? 'selected' : ''}>每周 3 天（三分化）</option>
                  <option value="4" ${Number(profile.daysPerWeek) === 4 ? 'selected' : ''}>每周 4 天（四分化）</option>
                  <option value="5" ${Number(profile.daysPerWeek) === 5 ? 'selected' : ''}>每周 5 天（推拉腿+专项）</option>
                </select>
              </label>
              <label>训练经验
                <select name="level">
                  <option value="beginner" ${profile.level === 'beginner' ? 'selected' : ''}>新手（0–6个月）</option>
                  <option value="intermediate" ${profile.level === 'intermediate' ? 'selected' : ''}>进阶（6个月–2年）</option>
                  <option value="advanced" ${profile.level === 'advanced' ? 'selected' : ''}>高阶（2年以上）</option>
                </select>
              </label>
              <label>可用器材环境
                <select name="equipmentAccess">
                  <option value="full_gym" ${profile.equipmentAccess === 'full_gym' ? 'selected' : ''}>商业健身房全套器材</option>
                  <option value="dumbbells_only" ${profile.equipmentAccess === 'dumbbells_only' ? 'selected' : ''}>仅哑铃 + 训练凳</option>
                  <option value="bodyweight" ${profile.equipmentAccess === 'bodyweight' ? 'selected' : ''}>居家徒手 / 单杠</option>
                </select>
              </label>
              <label>优先强化部位
                <select name="focusArea">
                  <option value="upper_chest_delt" ${profile.focusArea === 'upper_chest_delt' ? 'selected' : ''}>上胸 + 宽肩立体感</option>
                  <option value="balanced" ${profile.focusArea === 'balanced' ? 'selected' : ''}>全身均衡发展</option>
                  <option value="back_width" ${profile.focusArea === 'back_width' ? 'selected' : ''}>背部倒三角与厚度</option>
                  <option value="arms" ${profile.focusArea === 'arms' ? 'selected' : ''}>手臂围度（二头+三头）</option>
                  <option value="legs" ${profile.focusArea === 'legs' ? 'selected' : ''}>下肢臀腿强化</option>
                </select>
              </label>
            </div>

            <div class="ai-actions">
              <button type="submit" class="ai-btn-primary">按当前参数生成计划</button>
              <button type="button" id="ai-copy-prompt" class="ai-btn-secondary">复制 AI Prompt</button>
              <button type="button" id="ai-export-md" class="ai-btn-secondary">导出 Markdown</button>
            </div>

            <details class="ai-api-box">
              <summary>接入外部 AI 大模型（OpenAI 兼容接口 / 导入 AI 返回 JSON）</summary>
              <div class="ai-api-inner">
                <p class="ai-api-tip">支持接入 OpenAI / DeepSeek / Gemini 代理或自建后端（自建代理可留空 Key）。API Key 仅暂存于当前标签页会话（关闭即清除），不写入持久化存储。也可使用「复制 AI Prompt」粘贴返回 JSON。</p>
                <div class="ai-fields-grid">
                  <label>API Endpoint<input type="url" id="ai-endpoint" placeholder="https://api.openai.com/v1" value="${h(aiConfig.endpoint)}" /></label>
                  <label>Model 名称<input type="text" id="ai-model" placeholder="gpt-4o-mini" value="${h(aiConfig.model)}" /></label>
                  <label>API Key（可选，代理模式可留空）<input type="password" id="ai-key" autocomplete="off" placeholder="sk-..." value="${h(aiConfig.apiKey)}" /></label>
                </div>
                <div class="ai-actions">
                  <button type="button" id="ai-call-api" class="ai-btn-primary">调用外部 AI 生成</button>
                </div>
                <label class="ai-json-label">或粘贴任意大模型返回的计划 JSON：
                  <textarea id="ai-json-input" rows="4" placeholder='{"title":"...","days":[...]}'></textarea>
                </label>
                <div class="ai-actions">
                  <button type="button" id="ai-import-json" class="ai-btn-secondary">解析 JSON 并绑定 3D 模型</button>
                </div>
                <p id="ai-status-msg" class="ai-status-msg" role="status"></p>
              </div>
            </details>
          </form>

          <aside class="ai-metrics" id="ai-metrics-card"></aside>
        </div>
      </section>

      <!-- Program Section (AI定制结果 / 三分化 / 四分化 / 部位专项) -->
      <section class="ppl-section" id="program-panel" aria-labelledby="ppl-title">
        <div class="ppl-top">
          <div>
            <span class="library-eyebrow" id="ppl-badge"><i></i> PERSONALIZED PLAN</span>
            <h2 id="ppl-title">个人专属计划</h2>
            <p id="ppl-desc" class="ppl-desc"></p>
          </div>
          <div class="ppl-tabs" id="ppl-subtabs" role="tablist" aria-label="训练日或专项切换"></div>
        </div>
        <div class="ppl-bar-row">
          <p id="ppl-meta" class="ppl-meta"></p>
          <div class="ppl-progress-wrap">
            <span id="ppl-progress-text" class="ppl-progress-text"></span>
            <button type="button" id="ppl-reset-log" class="ppl-reset-btn">重置当日打卡</button>
          </div>
        </div>
        <div id="ppl-grid" class="ppl-grid"></div>
      </section>

      <!-- Full 3D Equipment & Exercise Browser -->
      <section class="library-browser" id="library-panel" aria-labelledby="library-title">
        <div class="library-section-top">
          <div>
            <span class="library-eyebrow">EXPLORE ALL ${EXERCISES.length} 3D MODELS</span>
            <h2 id="library-title">全器材 3D 动作库</h2>
          </div>
          <label class="library-search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg>
            <input type="search" aria-label="搜索动作" placeholder="搜索动作、肌肉或器材…" autocomplete="off"/>
            <button type="button" aria-label="清除搜索" hidden>×</button>
          </label>
        </div>
        <div class="library-filters" role="group" aria-label="按主要训练部位筛选">
          ${categories.map((cat) => `<button data-category="${h(cat.id)}" aria-pressed="${cat.id === 'all'}">${h(cat.label)}<span>${cat.id === 'all' ? EXERCISES.length : EXERCISES.filter((e) => e.category === cat.id).length}</span></button>`).join('')}
        </div>
        <div class="equip-filters" role="group" aria-label="按器材类型筛选">
          ${EQUIPMENT_FILTERS.map((eq) => `<button type="button" data-equip="${h(eq.id)}" aria-pressed="${eq.id === 'all'}">${h(eq.label)}<span>${eq.id === 'all' ? catalogue.length : catalogue.filter((e) => e.equipGroup === eq.id).length}</span></button>`).join('')}
        </div>
        <div class="library-results-meta">
          <p id="library-result-count" role="status" aria-live="polite"></p>
          <span>支持 部位 × 器材 交叉筛选</span>
        </div>
        <div class="library-content">
          <div id="library-results"></div>
          <aside class="library-guide">
            <span class="library-eyebrow">HOW TO EXPLORE</span>
            <h3>从看懂，到掌握。</h3>
            <ol>
              <li><b>01</b><div><strong>录入参数或选分化</strong><p>顶部栏目支持 AI 定制、三分化、四分化与 6 大部位专项一键切换。</p></div></li>
              <li><b>02</b><div><strong>看懂主辅发力</strong><p>进入任意 3D 模型，深红为主发力肌群，浅红为辅助稳定肌群。</p></div></li>
              <li><b>03</b><div><strong>打卡与组间计时</strong><p>直接在计划卡片中勾选完成组数、启动组间倒计时，并流畅切换上下动作。</p></div></li>
            </ol>
            <a href="./anatomy/">想先认识全身肌肉骨骼？<span>打开 3D 人体图谱 ↗</span></a>
          </aside>
        </div>
      </section>
    </main>
    <footer class="library-footer">
      <span>MOVEMENT LAB</span>
      <p>当前已集成 ${EXERCISES.length} 个 3D 动作模型（含自由重量、龙门架绳索与固定器械）与 AI 个性化计划生成引擎。</p>
      <span>观察 · 理解 · 练习</span>
    </footer>
  </div>

  <!-- Floating Rest Timer Widget -->
  <aside class="rest-timer" id="rest-timer" hidden aria-live="polite" aria-label="组间休息倒计时">
    <div class="rest-timer-head">
      <span id="rest-timer-label">组间休息</span>
      <button type="button" id="rest-timer-close" aria-label="关闭计时器">×</button>
    </div>
    <div class="rest-timer-clock" id="rest-timer-clock">01:30</div>
    <div class="rest-timer-bar"><i id="rest-timer-fill"></i></div>
    <div class="rest-timer-controls">
      <button type="button" id="rest-timer-minus">-15s</button>
      <button type="button" id="rest-timer-toggle" class="primary">暂停</button>
      <button type="button" id="rest-timer-plus">+15s</button>
    </div>
  </aside>`

  let category = 'all'
  let equip = 'all'
  const input = document.querySelector('.library-search input')
  const clear = document.querySelector('.library-search button')

  // ---------------- Rest Timer State ----------------
  const timerEl = document.querySelector('#rest-timer')
  const timerLabelEl = document.querySelector('#rest-timer-label')
  const timerClockEl = document.querySelector('#rest-timer-clock')
  const timerFillEl = document.querySelector('#rest-timer-fill')
  const timerToggleEl = document.querySelector('#rest-timer-toggle')
  let timerTotal = 90
  let timerRemain = 90
  let timerRunning = false
  let timerInterval = null

  function updateTimerUI() {
    timerClockEl.textContent = formatSec(timerRemain)
    timerClockEl.classList.toggle('done', timerRemain === 0)
    timerFillEl.style.width = `${timerTotal > 0 ? Math.max(0, Math.min(100, (timerRemain / timerTotal) * 100)) : 0}%`
    timerToggleEl.textContent = timerRemain === 0 ? '重来' : timerRunning ? '暂停' : '继续'
  }

  function stopTimerLoop() {
    if (timerInterval) {
      clearInterval(timerInterval)
      timerInterval = null
    }
    timerRunning = false
  }

  function startRestTimer(seconds, label = '组间休息') {
    stopTimerLoop()
    timerTotal = Math.max(15, seconds)
    timerRemain = timerTotal
    timerLabelEl.textContent = label
    timerEl.hidden = false
    timerRunning = true
    updateTimerUI()
    timerInterval = setInterval(() => {
      if (!timerRunning) return
      timerRemain = Math.max(0, timerRemain - 1)
      updateTimerUI()
      if (timerRemain === 0) {
        stopTimerLoop()
        playTimerBeep()
        updateTimerUI()
      }
    }, 1000)
  }

  timerToggleEl.onclick = () => {
    if (timerRemain === 0) {
      startRestTimer(timerTotal, timerLabelEl.textContent)
      return
    }
    if (timerRunning) {
      stopTimerLoop()
    } else {
      timerRunning = true
      if (!timerInterval) {
        timerInterval = setInterval(() => {
          if (!timerRunning) return
          timerRemain = Math.max(0, timerRemain - 1)
          updateTimerUI()
          if (timerRemain === 0) {
            stopTimerLoop()
            playTimerBeep()
            updateTimerUI()
          }
        }, 1000)
      }
    }
    updateTimerUI()
  }
  document.querySelector('#rest-timer-minus').onclick = () => {
    timerRemain = Math.max(0, timerRemain - 15)
    updateTimerUI()
  }
  document.querySelector('#rest-timer-plus').onclick = () => {
    timerRemain += 15
    timerTotal = Math.max(timerTotal, timerRemain)
    updateTimerUI()
  }
  document.querySelector('#rest-timer-close').onclick = () => {
    stopTimerLoop()
    timerEl.hidden = true
  }

  // ---------------- Metrics & Program Rendering ----------------
  function renderMetricsCard(plan) {
    const m = plan.metrics
    const card = document.querySelector('#ai-metrics-card')
    const badge = document.querySelector('#ai-source-badge')
    if (badge) badge.textContent = plan.source === 'ai-custom' ? '外部 AI 定制计划' : '本地智能引擎'
    card.innerHTML = `
      <span class="library-eyebrow">BODY ANALYSIS &amp; TARGETS</span>
      <h3>身体指标与营养建议</h3>
      <div class="ai-stat-row">
        <div><span>BMI</span><strong>${h(m.bmi)}</strong></div>
        <div><span>每日建议热量</span><strong>${h(m.calories)}</strong></div>
        <div><span>每日蛋白质</span><strong>${h(m.proteinRange)}</strong></div>
      </div>
      <div class="ai-goal-pill">${h(m.goalLabel)}</div>
      <ul class="ai-notes-list">
        ${(m.notes || []).map((n) => `<li>${h(n)}</li>`).join('')}
      </ul>
    `
  }

  function renderProgram() {
    saveHubState(activeHub, activeDayIdx)

    const aiPanel = document.querySelector('#ai-panel')
    const progPanel = document.querySelector('#program-panel')
    const libPanel = document.querySelector('#library-panel')
    document.querySelectorAll('.hub-tab').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.hub === activeHub))
    })

    aiPanel.hidden = activeHub !== 'ai'
    if (activeHub === 'library') {
      progPanel.hidden = true
      libPanel.hidden = false
      return
    }
    progPanel.hidden = false
    libPanel.hidden = false

    let badgeText, titleText, descText, days
    if (activeHub === 'ai') {
      renderMetricsCard(customPlan)
      badgeText = customPlan.source === 'ai-custom' ? 'AI PRESCRIBED WORKOUT PLAN' : 'PERSONALIZED GENERATED PLAN'
      titleText = customPlan.title
      const gTxt = customPlan.profile.gender === 'female' ? '女' : '男'
      descText = `根据 ${gTxt} · ${customPlan.profile.age || 25}岁 · ${customPlan.profile.heightCm}cm / ${customPlan.profile.weightKg}kg / 肩宽 ${customPlan.profile.shoulderCm}cm 生成，点击主选或平替即可进入 3D 动作并保留上下切换。`
      days = customPlan.days
    } else {
      const section = PROGRAM_SECTIONS.find((s) => s.id === activeHub) || PROGRAM_SECTIONS[0]
      badgeText = section.badge
      titleText = section.title
      descText = section.desc
      days = section.days
    }

    if (activeDayIdx >= days.length) activeDayIdx = 0
    const day = days[activeDayIdx]
    const dayKey = `${activeHub}:${day.id}`

    document.querySelector('#ppl-badge').innerHTML = `<i></i> ${h(badgeText)}`
    document.querySelector('#ppl-title').textContent = titleText
    document.querySelector('#ppl-desc').textContent = descText

    const subtabsEl = document.querySelector('#ppl-subtabs')
    subtabsEl.innerHTML = days
      .map((d, idx) => `<button type="button" class="ppl-tab" data-ppl-day="${idx}" aria-selected="${idx === activeDayIdx}">${h(d.label)}</button>`)
      .join('')
    subtabsEl.querySelectorAll('.ppl-tab').forEach((btn) => {
      btn.onclick = () => {
        activeDayIdx = Number(btn.dataset.pplDay)
        renderProgram()
      }
    })

    document.querySelector('#ppl-meta').textContent = day.meta

    let totalSets = 0
    let doneSets = 0
    const dayLog = workoutLog[dayKey] || {}

    const gridEl = document.querySelector('#ppl-grid')
    gridEl.innerHTML = day.items.map((item, idx) => {
      const setCount = parseSetCount(item.sets)
      const restSec = parseRestSeconds(item.rest)
      const checkedArr = Array.isArray(dayLog[idx]) ? dayLog[idx] : []
      totalSets += setCount
      for (let s = 0; s < setCount; s++) if (checkedArr[s]) doneSets++

      const setButtons = Array.from({ length: setCount }, (_, s) => {
        const done = !!checkedArr[s]
        return `<button type="button" class="set-pill" data-item-idx="${idx}" data-set-idx="${s}" data-rest-sec="${restSec}" aria-pressed="${done}">${done ? '✓' : `S${s + 1}`}</button>`
      }).join('')

      return `
      <article class="ppl-card ${checkedArr.filter(Boolean).length >= setCount ? 'is-complete' : ''}">
        <div class="ppl-card-head">
          <h3>${idx + 1}. ${h(item.title)}</h3>
          <span class="ppl-sets">${h(item.sets)} · ${h(item.rest)}</span>
        </div>
        <p class="ppl-cue">${h(item.cue)}</p>
        <div class="ppl-checkin-row">
          <div class="set-pills" role="group" aria-label="组数打卡">${setButtons}</div>
          <button type="button" class="rest-trigger" data-rest-sec="${restSec}" data-rest-title="${h(item.title)}">⏱ ${h(item.rest)}</button>
        </div>
        <div class="ppl-options">
          ${(item.options || []).map((opt) => {
            const matched = catalogueById.get(opt.exId)
            const href = matched ? matched.href : `./exercises/${encodeURIComponent(opt.exId)}/`
            return `<a class="ppl-opt" href="${h(href)}" data-ctx-item="${idx}" data-ctx-ex="${h(opt.exId)}">
              <span class="ppl-role">${h(opt.role)}</span>
              <span class="ppl-name">${h(opt.name)}</span>
              <span class="ppl-note">${h(opt.note)} ↗</span>
            </a>`
          }).join('')}
        </div>
      </article>
    `
    }).join('')

    const progText = document.querySelector('#ppl-progress-text')
    if (progText) progText.textContent = `当日打卡：${doneSets} / ${totalSets} 组`

    // Wire set check-in buttons
    gridEl.querySelectorAll('.set-pill').forEach((btn) => {
      btn.onclick = () => {
        const itemIdx = Number(btn.dataset.itemIdx)
        const setIdx = Number(btn.dataset.setIdx)
        const restSec = Number(btn.dataset.restSec) || 90
        if (!workoutLog[dayKey]) workoutLog[dayKey] = {}
        const arr = Array.isArray(workoutLog[dayKey][itemIdx]) ? [...workoutLog[dayKey][itemIdx]] : []
        const nextVal = !arr[setIdx]
        arr[setIdx] = nextVal
        workoutLog[dayKey][itemIdx] = arr
        saveWorkoutLog(workoutLog)
        if (nextVal) {
          const itemTitle = day.items[itemIdx]?.title || '组间休息'
          startRestTimer(restSec, `${itemTitle} · 第 ${setIdx + 1} 组后休息`)
        }
        renderProgram()
      }
    })

    // Wire manual rest timer triggers
    gridEl.querySelectorAll('.rest-trigger').forEach((btn) => {
      btn.onclick = () => {
        startRestTimer(Number(btn.dataset.restSec) || 90, `${btn.dataset.restTitle || '组间'}休息`)
      }
    })

    // Wire plan context persistence when jumping into a 3D exercise
    gridEl.querySelectorAll('.ppl-opt').forEach((link) => {
      link.addEventListener('click', () => {
        const clickedItemIdx = Number(link.dataset.ctxItem)
        const clickedExId = link.dataset.ctxEx
        const sequence = day.items.map((it, i) => {
          const opt = i === clickedItemIdx
            ? (it.options.find((o) => o.exId === clickedExId) || it.options[0])
            : it.options[0]
          return {
            exId: opt.exId,
            title: opt.name || it.title,
            itemTitle: it.title,
            sets: it.sets,
            rest: it.rest,
          }
        })
        savePlanExerciseContext({
          hub: activeHub,
          dayIdx: activeDayIdx,
          planTitle: titleText,
          dayLabel: day.label,
          returnHash: `#hub=${encodeURIComponent(activeHub)}&day=${activeDayIdx}`,
          sequence,
        })
      })
    })

    const resetBtn = document.querySelector('#ppl-reset-log')
    if (resetBtn) {
      resetBtn.onclick = () => {
        delete workoutLog[dayKey]
        saveWorkoutLog(workoutLog)
        renderProgram()
      }
    }
  }

  function renderLibrary() {
    const baseMatches = filterExercises(input.value, category, catalogue)
    const matches = equip === 'all' ? baseMatches : baseMatches.filter((e) => e.equipGroup === equip)
    const count = document.querySelector('#library-result-count')
    count.textContent = input.value.trim() || category !== 'all' || equip !== 'all'
      ? `筛选出 ${matches.length} 个 3D 动作 · 共 ${EXERCISES.length} 个`
      : `全部 ${EXERCISES.length} 个 3D 动作`
    clear.hidden = !input.value

    const results = document.querySelector('#library-results')
    results.replaceChildren()
    if (!matches.length) {
      const empty = document.createElement('div')
      empty.className = 'library-empty'
      empty.innerHTML = '<span>⌕</span><h3>暂时没有匹配的动作</h3><p>试试切换部位、器材类型或清除搜索词。</p><button type="button">重置全部筛选</button>'
      empty.querySelector('button').onclick = () => {
        category = 'all'
        equip = 'all'
        input.value = ''
        updateFilterButtons()
        renderLibrary()
      }
      results.append(empty)
      return
    }
    for (const exercise of matches) {
      const card = document.createElement('a')
      card.className = 'exercise-card'
      card.href = exercise.href
      card.setAttribute('aria-label', `${exercise.title}，进入3D演示`)
      const catLabel = categories.find((c) => c.id === exercise.category)?.label || ''
      card.innerHTML = `<div class="exercise-art"><img class="exercise-preview" loading="lazy" decoding="async" width="640" height="340" src="${h(exercise.thumbnail)}" alt="${h(exercise.title)}三维演示" /><span class="exercise-available"><i></i> 可交互 3D</span><span class="exercise-play" aria-hidden="true">↗</span></div><div class="exercise-card-body"><span class="exercise-category">${h(catLabel)} <span>／</span> ${h(exercise.equipment.join(' · '))}</span><h3>${h(exercise.title)}</h3><p class="exercise-english">${h(exercise.english)}</p><p class="exercise-description">${h(exercise.description)}</p><div class="exercise-tags"><span>${h(exercise.muscles[0] || '')}</span><span>3D 动作</span><span>肌群标色</span></div><div class="exercise-card-bottom"><span>进入 3D 演示</span><b>→</b></div></div>`
      results.append(card)
    }
  }

  function updateFilterButtons() {
    document.querySelectorAll('[data-category]').forEach((button) => {
      button.setAttribute('aria-pressed', String(category === button.dataset.category))
    })
    document.querySelectorAll('[data-equip]').forEach((button) => {
      button.setAttribute('aria-pressed', String(equip === button.dataset.equip))
    })
  }

  function readFormProfile() {
    const fd = new FormData(document.querySelector('#ai-profile-form'))
    return {
      gender: fd.get('gender') === 'female' ? 'female' : 'male',
      age: Number(fd.get('age')) || 25,
      heightCm: Number(fd.get('heightCm')) || 170,
      weightKg: Number(fd.get('weightKg')) || 66,
      shoulderCm: Number(fd.get('shoulderCm')) || 51,
      goal: String(fd.get('goal') || 'hypertrophy'),
      daysPerWeek: Number(fd.get('daysPerWeek')) || 3,
      level: String(fd.get('level') || 'intermediate'),
      equipmentAccess: String(fd.get('equipmentAccess') || 'full_gym'),
      focusArea: String(fd.get('focusArea') || 'upper_chest_delt'),
    }
  }

  function setAiStatus(msg, isErr = false) {
    const el = document.querySelector('#ai-status-msg')
    if (!el) return
    el.textContent = msg
    el.style.color = isErr ? '#f59e0b' : '#83d9c1'
  }

  document.querySelector('#ai-profile-form').onsubmit = (e) => {
    e.preventDefault()
    profile = readFormProfile()
    saveJson(PROFILE_STORAGE_KEY, profile)
    customPlan = generateRuleBasedPlan(profile)
    saveJson(PLAN_STORAGE_KEY, customPlan)
    activeDayIdx = 0
    renderProgram()
  }

  document.querySelector('#ai-copy-prompt').onclick = async () => {
    profile = readFormProfile()
    const prompt = buildAIPrompt(profile)
    try {
      await navigator.clipboard.writeText(prompt)
      setAiStatus(`已复制含 ${EXERCISES.length} 个 3D 动作 ID 的 AI Prompt 到剪贴板！`)
      document.querySelector('.ai-api-box').open = true
    } catch {
      document.querySelector('.ai-api-box').open = true
      document.querySelector('#ai-json-input').value = prompt
      setAiStatus('已将 Prompt 填入下方文本框，请全选复制。')
    }
  }

  document.querySelector('#ai-export-md').onclick = async () => {
    const md = planToMarkdown(customPlan)
    try {
      await navigator.clipboard.writeText(md)
      const btn = document.querySelector('#ai-export-md')
      const orig = btn.textContent
      btn.textContent = '已复制 Markdown ✓'
      setTimeout(() => { btn.textContent = orig }, 1800)
    } catch {
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'workout-plan.md'
      a.click()
    }
  }

  const aiCallBtn = document.querySelector('#ai-call-api')
  aiCallBtn.onclick = async () => {
    if (aiCallBtn.disabled) return
    profile = readFormProfile()
    aiConfig = {
      endpoint: document.querySelector('#ai-endpoint').value.trim(),
      model: document.querySelector('#ai-model').value.trim() || 'gpt-4o-mini',
      apiKey: document.querySelector('#ai-key').value.trim(),
    }
    saveJson(PROFILE_STORAGE_KEY, profile)
    // Only persist non-secret endpoint & model in localStorage; keep apiKey in sessionStorage only
    saveJson(AI_CFG_STORAGE_KEY, { endpoint: aiConfig.endpoint, model: aiConfig.model })
    saveSessionKey(aiConfig.apiKey)

    const origText = aiCallBtn.textContent
    aiCallBtn.disabled = true
    aiCallBtn.textContent = '请求中…'
    setAiStatus('正在请求外部 AI 模型生成计划（最长等待 45 秒）…')
    try {
      customPlan = await callExternalAIPlan(profile, aiConfig)
      saveJson(PLAN_STORAGE_KEY, customPlan)
      activeDayIdx = 0
      renderProgram()
      const suffix = customPlan.autoMatchedCount > 0 ? `（其中 ${customPlan.autoMatchedCount} 个未命中 ID 已自动匹配最相近 3D 模型）` : ''
      setAiStatus(`外部 AI 计划已生成并绑定 3D 动作模型！${suffix}`)
    } catch (err) {
      setAiStatus(err.message || '调用失败', true)
    } finally {
      aiCallBtn.disabled = false
      aiCallBtn.textContent = origText
    }
  }

  document.querySelector('#ai-import-json').onclick = () => {
    profile = readFormProfile()
    const raw = document.querySelector('#ai-json-input').value
    try {
      customPlan = parseAndValidateAIPlan(raw, profile)
      saveJson(PROFILE_STORAGE_KEY, profile)
      saveJson(PLAN_STORAGE_KEY, customPlan)
      activeDayIdx = 0
      renderProgram()
      const suffix = customPlan.autoMatchedCount > 0 ? `（${customPlan.autoMatchedCount} 项已智能匹配最相近 3D 模型）` : ''
      setAiStatus(`JSON 解析成功，已绑定 3D 动作演示！${suffix}`)
    } catch (err) {
      setAiStatus(`JSON 格式有误: ${err.message}`, true)
    }
  }

  document.querySelectorAll('.hub-tab').forEach((btn) => {
    btn.onclick = () => {
      activeHub = btn.dataset.hub
      activeDayIdx = 0
      renderProgram()
      if (activeHub === 'library') {
        document.querySelector('#library-panel').scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  })

  document.querySelectorAll('[data-category]').forEach((button) => {
    button.onclick = () => { category = button.dataset.category; updateFilterButtons(); renderLibrary() }
  })
  document.querySelectorAll('[data-equip]').forEach((button) => {
    button.onclick = () => { equip = button.dataset.equip; updateFilterButtons(); renderLibrary() }
  })
  input.oninput = renderLibrary
  clear.onclick = () => { input.value = ''; input.focus(); renderLibrary() }

  renderProgram()
  renderLibrary()
}
