import { randomUUID } from 'node:crypto'
import { dictionary, reloadDictionary, tierLabel, wordCard } from './dictionary.js'
import { gradeCard, isMastered, normalizeRating, stateName } from './srs.js'

const DAY_MS = 86_400_000
const DEFAULT_EXAM_DATE = '2027-12-25'
const TIERS = ['foundation', 'core', 'extended']
const STATUSES = ['all', 'unseen', 'learning', 'review', 'known', 'due', 'mastered']
const ACTIVITIES = ['vocabulary', 'review', 'reading', 'listening', 'speaking', 'writing', 'mixed']
const MODES = ['recognition', 'context', 'cloze', 'spelling', 'listening', 'speaking', 'equiz', 'other']
const RATINGS = ['again', 'hard', 'good', 'easy']
export const DOMAIN_NAME = 'kaoyan_english'

export class CoachError extends Error {
  constructor(message, code = 'bad_request', status = 400) {
    super(message)
    this.name = 'CoachError'
    this.code = code
    this.status = status
  }
}

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const clampInt = (v, min, max, fallback) => {
  const n = Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(max, Math.round(n)))
}
const finiteOr = (v, fallback = 0) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}
const round1 = (v) => Math.round(v * 10) / 10

function pad2(n) {
  return String(n).padStart(2, '0')
}
export function dateKey(ms = Date.now()) {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}
function startOfDay(ms) {
  const d = new Date(ms)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}
function parseDateOnly(value) {
  if (typeof value !== 'string') return undefined
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!m) return undefined
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  const dt = new Date(y, mo - 1, d)
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return undefined
  dt.setHours(0, 0, 0, 0)
  return dt.getTime()
}
export function safeKey(value) {
  return String(value ?? '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '_')
}
function iso(ms) {
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null
}

function defaultSettings(now = Date.now()) {
  return {
    examDate: DEFAULT_EXAM_DATE,
    dailyMinutes: 30,
    newLimit: 20,
    createdAt: now,
    updatedAt: now,
  }
}

function parseSettings(value) {
  if (!isObject(value)) throw new Error('settings record must be an object')
  const now = Date.now()
  const examDate = parseDateOnly(value.examDate) === undefined ? DEFAULT_EXAM_DATE : value.examDate
  return {
    examDate,
    dailyMinutes: clampInt(value.dailyMinutes, 15, 180, 30),
    newLimit: clampInt(value.newLimit, 5, 60, 20),
    createdAt: finiteOr(value.createdAt, now),
    updatedAt: finiteOr(value.updatedAt, now),
  }
}

function parseCard(value) {
  if (!isObject(value)) return null
  return {
    due: finiteOr(value.due, 0),
    stability: finiteOr(value.stability, 0),
    difficulty: finiteOr(value.difficulty, 0),
    elapsed_days: finiteOr(value.elapsed_days, 0),
    scheduled_days: finiteOr(value.scheduled_days, 0),
    learning_steps: finiteOr(value.learning_steps, 0),
    reps: finiteOr(value.reps, 0),
    lapses: finiteOr(value.lapses, 0),
    state: finiteOr(value.state, 0),
    last_review: value.last_review === null || value.last_review === undefined ? null : finiteOr(value.last_review, 0),
  }
}

function parseItem(value) {
  if (!isObject(value) || typeof value.word !== 'string') throw new Error('item record is invalid')
  const status = ['learning', 'review', 'known'].includes(value.status) ? value.status : 'learning'
  return {
    word: value.word,
    status,
    card: parseCard(value.card),
    introducedAt: value.introducedAt == null ? null : finiteOr(value.introducedAt, null),
    firstSeenAt: value.firstSeenAt == null ? null : finiteOr(value.firstSeenAt, null),
    lastReviewedAt: value.lastReviewedAt == null ? null : finiteOr(value.lastReviewedAt, null),
    lastGrade: RATINGS.includes(value.lastGrade) ? value.lastGrade : null,
    exposure: clampInt(value.exposure, 0, 1_000_000, 0),
    source: typeof value.source === 'string' ? value.source : null,
    knownAt: value.knownAt == null ? null : finiteOr(value.knownAt, null),
  }
}

function blankDaily(date) {
  return {
    date,
    newIntroduced: 0,
    reviewed: 0,
    ratings: 0,
    correct: 0,
    hard: 0,
    again: 0,
    flashMs: 0,
    studyMs: 0,
    sessions: 0,
    chatMinutes: 0,
  }
}

function parseDaily(value) {
  if (!isObject(value) || typeof value.date !== 'string') throw new Error('daily record is invalid')
  return {
    date: value.date,
    newIntroduced: clampInt(value.newIntroduced, 0, 1_000_000, 0),
    reviewed: clampInt(value.reviewed, 0, 1_000_000, 0),
    ratings: clampInt(value.ratings, 0, 1_000_000, 0),
    correct: clampInt(value.correct, 0, 1_000_000, 0),
    hard: clampInt(value.hard, 0, 1_000_000, 0),
    again: clampInt(value.again, 0, 1_000_000, 0),
    flashMs: clampInt(value.flashMs, 0, 9_000_000_000, 0),
    studyMs: clampInt(value.studyMs, 0, 9_000_000_000, 0),
    sessions: clampInt(value.sessions, 0, 1_000_000, 0),
    chatMinutes: clampInt(value.chatMinutes, 0, 1_000_000, 0),
  }
}

function parseError(value) {
  if (!isObject(value) || typeof value.word !== 'string') throw new Error('error record is invalid')
  const modes = {}
  for (const m of MODES) modes[m] = clampInt(value.modes?.[m], 0, 1_000_000, 0)
  return {
    word: value.word,
    count: clampInt(value.count, 0, 1_000_000, 0),
    lastAt: finiteOr(value.lastAt, 0),
    modes,
    lastWrong: typeof value.lastWrong === 'string' ? value.lastWrong.slice(0, 200) : null,
  }
}

function parseSession(value) {
  if (!isObject(value) || typeof value.id !== 'string') throw new Error('session record is invalid')
  return {
    id: value.id,
    date: typeof value.date === 'string' ? value.date : dateKey(),
    createdAt: finiteOr(value.createdAt, 0),
    activity: ACTIVITIES.includes(value.activity) ? value.activity : 'mixed',
    minutes: clampInt(value.minutes, 0, 300, 0),
    summary: typeof value.summary === 'string' ? value.summary.slice(0, 1000) : '',
    newWords: Array.isArray(value.newWords) ? value.newWords.filter((w) => typeof w === 'string').slice(0, 30) : [],
    weakWords: Array.isArray(value.weakWords) ? value.weakWords.filter((w) => typeof w === 'string').slice(0, 30) : [],
    nextStep: typeof value.nextStep === 'string' ? value.nextStep.slice(0, 300) : null,
  }
}

function parseDiagnostic(value) {
  if (!isObject(value) || typeof value.id !== 'string') throw new Error('diagnostic record is invalid')
  return {
    id: value.id,
    createdAt: finiteOr(value.createdAt, 0),
    date: typeof value.date === 'string' ? value.date : dateKey(),
    answered: clampInt(value.answered, 0, 500, 0),
    known: clampInt(value.known, 0, 500, 0),
    estimatedVocab: clampInt(value.estimatedVocab, 0, dictionary.total, 0),
    byTier: isObject(value.byTier) ? value.byTier : {},
  }
}

const schemaOf = (parse) => ({ parse })

export const DOMAIN_SPEC = {
  name: DOMAIN_NAME,
  version: 1,
  layout: 'per-record',
  tables: {
    settings: { valueSchema: schemaOf(parseSettings) },
    items: { valueSchema: schemaOf(parseItem) },
    errors: { valueSchema: schemaOf(parseError) },
    daily: { valueSchema: schemaOf(parseDaily) },
    sessions: { valueSchema: schemaOf(parseSession) },
    diagnostics: { valueSchema: schemaOf(parseDiagnostic) },
  },
}

function accuracyOf(ratings, again) {
  return ratings > 0 ? round1((ratings - again) / ratings * 100) : null
}

/** The single learning-state service shared by panel RPC and model tools. */
export class EnglishCoach {
  constructor(domain) {
    reloadDictionary()
    this.domain = domain
    this.settingsTable = domain.table('settings')
    this.itemTable = domain.table('items')
    this.errorTable = domain.table('errors')
    this.dailyTable = domain.table('daily')
    this.sessionTable = domain.table('sessions')
    this.diagnosticTable = domain.table('diagnostics')
    this.settings = defaultSettings()
  }

  async init(now = Date.now()) {
    const stored = this.settingsTable.get('default')
    if (stored === undefined) {
      this.settings = defaultSettings(now)
      await this.settingsTable.put('default', this.settings)
    } else {
      this.settings = stored
    }
  }

  getItem(word) {
    return this.itemTable.get(safeKey(word))
  }

  async putItem(item) {
    await this.itemTable.put(safeKey(item.word), item)
  }

  allItems() {
    const out = []
    for (const [, value] of this.itemTable.entries()) out.push(value)
    return out
  }

  registerEntry(word) {
    const found = dictionary.find(word)
    if (!found) throw new CoachError(`词库中没有「${String(word).slice(0, 40)}」。请换一个英文单词。`, 'word_not_found', 404)
    return found.entry
  }

  dueItems(now = Date.now()) {
    return this.allItems()
      .filter((item) => item.status !== 'known' && item.card && item.card.due <= now)
      .sort((a, b) => a.card.due - b.card.due)
  }

  daily(date = dateKey()) {
    return this.dailyTable.get(date) ?? blankDaily(date)
  }

  allDaily() {
    const out = []
    for (const [, value] of this.dailyTable.entries()) out.push(value)
    return out.sort((a, b) => a.date.localeCompare(b.date))
  }

  recentDaily(now, days) {
    const result = []
    for (let i = days - 1; i >= 0; i--) {
      const key = dateKey(startOfDay(now) - i * DAY_MS)
      result.push(this.daily(key))
    }
    return result
  }

  latestDiagnostic() {
    let best
    for (const [, d] of this.diagnosticTable.entries()) {
      if (!best || d.createdAt > best.createdAt) best = d
    }
    return best
  }

  recentAccuracy(now, days = 3) {
    let ratings = 0
    let again = 0
    for (const d of this.recentDaily(now, days)) {
      ratings += d.ratings
      again += d.again
    }
    return { ratings, again, accuracy: accuracyOf(ratings, again) }
  }

  newAllowance(now = Date.now()) {
    const today = this.daily(dateKey(now))
    const base = this.settings.newLimit
    const due = this.dueItems(now).length
    const recent = this.recentAccuracy(now, 3)
    let factor = 1
    const reasons = []
    if (due >= 150) {
      factor = 0.5
      reasons.push(`到期词积压 ${due} 个，新词量减半`)
    } else if (due >= 100) {
      factor = 0.8
      reasons.push(`到期词积压 ${due} 个，新词量下调 20%`)
    }
    if (recent.ratings >= 20 && recent.accuracy !== null && recent.accuracy < 75) {
      factor = Math.min(factor, 0.5)
      reasons.push(`近 3 天正确率 ${Math.round(recent.accuracy)}%，先巩固`)
    } else if (recent.ratings >= 20 && recent.accuracy !== null && recent.accuracy < 85 && factor === 1) {
      factor = 0.8
      reasons.push(`近 3 天正确率 ${Math.round(recent.accuracy)}%，新词量下调 20%`)
    }
    const effective = Math.max(5, Math.min(base, Math.round(base * factor)))
    return {
      baseLimit: base,
      effectiveLimit: effective,
      used: today.newIntroduced,
      remaining: Math.max(0, effective - today.newIntroduced),
      throttled: effective < base,
      reasons,
    }
  }

  todaySummary(now = Date.now()) {
    const d = this.daily(dateKey(now))
    const allowance = this.newAllowance(now)
    const studyMs = d.studyMs > 0 ? d.studyMs : d.flashMs
    return {
      date: d.date,
      newIntroduced: d.newIntroduced,
      reviewed: d.reviewed,
      ratings: d.ratings,
      correct: d.correct,
      hard: d.hard,
      again: d.again,
      flashMinutes: round1(d.flashMs / 60000),
      chatMinutes: d.chatMinutes,
      studyMinutes: round1(studyMs / 60000 + d.chatMinutes),
      accuracy: accuracyOf(d.ratings, d.again),
      sessions: d.sessions,
      newRemaining: allowance.remaining,
      newAllowance: allowance,
    }
  }

  phaseOf(daysLeft) {
    if (daysLeft > 300) {
      return {
        id: 'foundation',
        name: '基础补漏期',
        goal: '先把高频基础词和最简单句子的骨架补齐，按你设定的节奏稳定学习。',
        focusTier: 'foundation',
      }
    }
    if (daysLeft > 180) {
      return {
        id: 'core',
        name: '常用核心期',
        goal: '主攻常用核心词，用短句、完形填空和短文让词义进入语境。',
        focusTier: 'core',
      }
    }
    if (daysLeft > 90) {
      return {
        id: 'reading',
        name: '阅读强化期',
        goal: '词汇转为阅读能力：真题句子、题干选项词、翻译和写作高频词。',
        focusTier: 'core',
      }
    }
    if (daysLeft > 30) {
      return {
        id: 'sprint',
        name: '冲刺期',
        goal: '减少大面积开新词，主攻高频词、错词和成体系的小测。',
        focusTier: 'extended',
      }
    }
    return {
      id: 'final',
      name: '考前收口期',
      goal: '只复习高频词、错词和写作高频词，保持每天短时回顾的手感。',
      focusTier: 'extended',
    }
  }

  daysLeft(now = Date.now()) {
    const exam = parseDateOnly(this.settings.examDate) ?? parseDateOnly(DEFAULT_EXAM_DATE)
    return Math.max(0, Math.round((exam - startOfDay(now)) / DAY_MS))
  }

  /**
   * Which vocabulary tier new words come from first. The phase sets the
   * default, and a placement-check estimate moves a foundation-phase learner
   * up to core, or pulls a weaker learner back to foundation.
   */
  newTierOrder(now = Date.now()) {
    const focusDefault = this.phaseOf(this.daysLeft(now)).focusTier
    let focus = focusDefault
    const diag = this.latestDiagnostic()
    if (diag) {
      const est = Number(diag.estimatedVocab) || 0
      if (est >= 5000) focus = 'extended'
      else if (est < 1200) focus = 'foundation'
      else if (focusDefault === 'foundation') focus = est >= 2000 ? 'core' : 'foundation'
      else if (focusDefault === 'extended') focus = est < 3000 ? 'core' : 'extended'
      else focus = 'core'
    }
    return [focus, ...TIERS.filter((tier) => tier !== focus)]
  }

  vocabularyStats(now = Date.now()) {
    const items = this.allItems()
    const counts = {
      started: 0,
      learning: 0,
      review: 0,
      known: 0,
      mastered: 0,
      due: 0,
    }
    const byTier = {}
    for (const tier of TIERS) byTier[tier] = { total: dictionary.tiers[tier] ?? 0, started: 0, known: 0, mastered: 0 }
    for (const item of items) {
      if (item.status === 'known') {
        counts.known += 1
        const knownEntry = dictionary.get(item.word)
        if (knownEntry && byTier[knownEntry.tier]) byTier[knownEntry.tier].known += 1
        continue
      }
      counts.started += 1
      if (item.status === 'review') counts.review += 1
      else counts.learning += 1
      if (isMastered(item.card)) counts.mastered += 1
      if (item.card && item.card.due <= now) counts.due += 1
      const entry = dictionary.get(item.word)
      if (entry) {
        if (byTier[entry.tier]) {
          byTier[entry.tier].started += 1
          if (isMastered(item.card)) byTier[entry.tier].mastered += 1
        }
      }
    }
    return {
      libraryTotal: dictionary.total,
      started: counts.started,
      learning: counts.learning,
      review: counts.review,
      known: counts.known,
      mastered: counts.mastered,
      due: counts.due,
      byTier,
      tiers: dictionary.tiers,
    }
  }

  forecast(now = Date.now(), days = 7) {
    const start = startOfDay(now)
    const forecast = []
    const items = this.allItems().filter((i) => i.status !== 'known' && i.card)
    for (let i = 0; i < days; i++) {
      const dayStart = start + i * DAY_MS
      const dayEnd = dayStart + DAY_MS
      const count = items.filter((item) => i === 0
        ? item.card.due < dayEnd
        : item.card.due >= dayStart && item.card.due < dayEnd).length
      forecast.push({ date: dateKey(dayStart), count })
    }
    return forecast
  }

  streak(now = Date.now()) {
    const daily = new Map(this.allDaily().map((d) => [d.date, d]))
    const active = (d) => d && (d.ratings > 0 || d.newIntroduced > 0 || d.sessions > 0 || d.chatMinutes > 0 || d.studyMs > 0)
    let cursor = startOfDay(now)
    if (!active(daily.get(dateKey(cursor)))) cursor -= DAY_MS
    let count = 0
    while (active(daily.get(dateKey(cursor)))) {
      count += 1
      cursor -= DAY_MS
    }
    return count
  }

  weekly(now = Date.now()) {
    const days = this.recentDaily(now, 7)
    let ratings = 0
    let again = 0
    let newIntroduced = 0
    let reviewed = 0
    let studyMs = 0
    let chatMinutes = 0
    let activeDays = 0
    for (const d of days) {
      ratings += d.ratings
      again += d.again
      newIntroduced += d.newIntroduced
      reviewed += d.reviewed
      studyMs += d.studyMs > 0 ? d.studyMs : d.flashMs
      chatMinutes += d.chatMinutes
      if (d.ratings > 0 || d.newIntroduced > 0 || d.sessions > 0 || d.chatMinutes > 0 || d.studyMs > 0) activeDays += 1
    }
    return {
      ratings,
      again,
      newIntroduced,
      reviewed,
      studyMinutes: round1(studyMs / 60000 + chatMinutes),
      activeDays,
      accuracy: accuracyOf(ratings, again),
    }
  }

  status(now = Date.now()) {
    const today = this.todaySummary(now)
    const vocabulary = this.vocabularyStats(now)
    const daysLeft = this.daysLeft(now)
    const phase = this.phaseOf(daysLeft)
    let nextAction
    if (today.newAllowance.remaining === 0 && vocabulary.due > 0) nextAction = `今天的新词额度已完成，先复习 ${vocabulary.due} 个到期词。`
    else if (vocabulary.due > 0) nextAction = `先复习 ${vocabulary.due} 个到期词，再学 ${today.newAllowance.remaining} 个新词。`
    else if (today.newAllowance.remaining > 0) nextAction = `到期词已清空，开始学习 ${today.newAllowance.remaining} 个新词。`
    else if (today.sessions === 0) nextAction = '单词任务完成，去对话做 10 分钟 AI 语境练习并记录一次会话。'
    else nextAction = '今天的最低任务已完成，有余力再读一小段英语或做一组纯复习。'
    return {
      date: dateKey(now),
      examDate: this.settings.examDate,
      daysLeft,
      phase,
      today,
      vocabulary,
      streakDays: this.streak(now),
      weekly: this.weekly(now),
      forecast: this.forecast(now, 7),
      latestDiagnostic: this.latestDiagnostic() ?? null,
      newWordOrder: this.newTierOrder(now).map((tier) => ({ tier, label: tierLabel(tier) })),
      nextAction,
      settings: { ...this.settings },
    }
  }

  async bootstrap(now = Date.now()) {
    return {
      meta: {
        title: '考研英语二 · 词汇教练',
        dataSource: dictionary.meta.source,
        dataLicense: dictionary.meta.license,
        libraryTotal: dictionary.total,
        tierLabels: Object.fromEntries(TIERS.map((t) => [t, tierLabel(t)])),
      },
      status: this.status(now),
    }
  }

  publicItem(entry, item, now, { includeMeanings = true } = {}) {
    const error = this.errorTable.get(safeKey(entry.word))
    return {
      ...wordCard(entry, { includeMeanings }),
      tierLabel: tierLabel(entry.tier),
      status: item?.status ?? 'unseen',
      state: item?.card ? stateName(item.card) : 'new',
      dueAt: item?.card ? iso(item.card.due) : null,
      dueInMs: item?.card ? item.card.due - now : null,
      introducedAt: item?.introducedAt ? iso(item.introducedAt) : null,
      lastReviewedAt: item?.lastReviewedAt ? iso(item.lastReviewedAt) : null,
      mastered: Boolean(item && isMastered(item.card)),
      errorCount: error?.count ?? 0,
      lastWrong: error?.lastWrong ?? null,
    }
  }

  async dueQueue(limit = 100, now = Date.now()) {
    const max = clampInt(limit, 1, 200, 100)
    const due = this.dueItems(now)
    const items = []
    for (const item of due.slice(0, max)) {
      const entry = dictionary.get(item.word)
      if (!entry) continue
      items.push({ ...this.publicItem(entry, item, now), isNew: false })
    }
    return {
      items,
      dueTotal: due.length,
      newRemaining: this.newAllowance(now).remaining,
      newAllowance: this.newAllowance(now),
    }
  }

  async newQueue(now = Date.now()) {
    const allowance = this.newAllowance(now)
    if (allowance.remaining <= 0) {
      return { items: [], remaining: 0, newAllowance: allowance }
    }
    const items = []
    const target = Math.min(allowance.remaining, 60)
    for (const tier of this.newTierOrder(now)) {
      for (const entry of dictionary.byTier(tier)) {
        if (items.length >= target) break
        if (this.getItem(entry.word)) continue
        items.push({
          ...wordCard(entry, { includeMeanings: true }),
          tierLabel: tierLabel(entry.tier),
          status: 'unseen',
          state: 'new',
          dueAt: null,
          dueInMs: null,
          introducedAt: null,
          lastReviewedAt: null,
          mastered: false,
          errorCount: 0,
          lastWrong: null,
          isNew: true,
        })
      }
      if (items.length >= target) break
    }
    return { items, remaining: allowance.remaining, newAllowance: allowance, tierOrder: this.newTierOrder(now) }
  }

  /**
   * One-click onboarding shortcut: mark the 100 most frequent foundation
   * words as already known. They can be restored from the word library.
   */
  async markBasicsKnown(now = Date.now(), count = 100) {
    const target = clampInt(count, 1, 200, 100)
    let marked = 0
    for (const entry of dictionary.byTier('foundation')) {
      if (marked >= target) break
      if (this.getItem(entry.word)) continue
      await this.putItem({
        word: entry.word,
        status: 'known',
        card: null,
        introducedAt: null,
        firstSeenAt: null,
        lastReviewedAt: null,
        lastGrade: null,
        exposure: 0,
        source: 'basic-skip',
        knownAt: now,
      })
      marked += 1
    }
    let remainingFoundation = 0
    for (const entry of dictionary.byTier('foundation')) {
      if (!this.getItem(entry.word)) remainingFoundation += 1
    }
    return { marked, remainingFoundation, total: target }
  }

  async markKnown(word, now = Date.now()) {
    const entry = this.registerEntry(word)
    const existing = this.getItem(entry.word)
    if (existing && existing.status !== 'known') {
      throw new CoachError('这个词已经在学习列表里了；如需跳过复习，请在复习卡里选择评分。', 'already_learning')
    }
    if (existing?.status === 'known') return { word: entry.word, status: 'known', unchanged: true }
    await this.putItem({
      word: entry.word,
      status: 'known',
      card: null,
      introducedAt: null,
      firstSeenAt: null,
      lastReviewedAt: null,
      lastGrade: null,
      exposure: 0,
      source: 'self-known',
      knownAt: now,
    })
    return { word: entry.word, status: 'known', unchanged: false }
  }

  async unmarkKnown(word) {
    const entry = this.registerEntry(word)
    const existing = this.getItem(entry.word)
    if (existing?.status === 'known') {
      await this.itemTable.delete(safeKey(entry.word))
      return { word: entry.word, status: 'unseen', restored: true }
    }
    return { word: entry.word, status: existing?.status ?? 'unseen', restored: false }
  }

  async recordError(word, mode, wrongAnswer, now) {
    const key = safeKey(word)
    const prev = this.errorTable.get(key)
    const modes = prev?.modes ?? {}
    for (const m of MODES) modes[m] = modes[m] ?? 0
    const next = {
      word,
      count: (prev?.count ?? 0) + 1,
      lastAt: now,
      modes: { ...modes, [mode]: (modes[mode] ?? 0) + 1 },
      lastWrong: typeof wrongAnswer === 'string' ? wrongAnswer.slice(0, 200) : (prev?.lastWrong ?? null),
    }
    await this.errorTable.put(key, next)
    return next
  }

  async updateDaily(now, mutate) {
    const key = dateKey(now)
    const prev = this.dailyTable.get(key) ?? blankDaily(key)
    const next = mutate({ ...prev })
    await this.dailyTable.put(key, next)
    return next
  }

  async gradeAnswer(input, now = Date.now()) {
    if (!isObject(input)) throw new CoachError('答案记录格式不正确。')
    const entry = this.registerEntry(input.word)
    const rating = normalizeRating(input.rating)
    const mode = MODES.includes(input.mode) ? input.mode : 'recognition'
    const elapsedMs = clampInt(input.elapsedMs, 0, 60000, 0)
    const existing = this.getItem(entry.word)
    if (existing?.status === 'known') {
      throw new CoachError('这个词已标记为认识，不参与评分；可在词库中恢复学习。', 'word_known')
    }
    const isNew = existing === undefined
    if (isNew && this.newAllowance(now).remaining <= 0) {
      throw new CoachError('今天的新词额度已用完，先复习到期词或明天再学新词。', 'new_limit_reached')
    }
    const result = gradeCard(existing?.card ?? null, rating, now)
    const status = result.card.state === 2 ? 'review' : 'learning'
    const item = {
      word: entry.word,
      status,
      card: result.card,
      introducedAt: existing?.introducedAt ?? now,
      firstSeenAt: existing?.firstSeenAt ?? now,
      lastReviewedAt: now,
      lastGrade: rating,
      exposure: (existing?.exposure ?? 0) + 1,
      source: existing?.source ?? (isNew ? 'study' : 'review'),
      knownAt: null,
    }
    await this.putItem(item)
    if (rating === 'again') await this.recordError(entry.word, mode, input.wrongAnswer, now)
    await this.updateDaily(now, (d) => {
      if (isNew) d.newIntroduced += 1
      else d.reviewed += 1
      d.ratings += 1
      if (rating === 'again') d.again += 1
      else d.correct += 1
      if (rating === 'hard') d.hard += 1
      d.flashMs += elapsedMs
      return d
    })
    return {
      word: entry.word,
      requestedWord: input.word,
      matchedForm: entry.word !== String(input.word).trim().toLowerCase(),
      rating,
      isNew,
      status,
      state: result.log.state,
      nextState: stateName(result.card),
      dueAt: iso(result.card.due),
      dueInMs: Math.max(0, result.card.due - now),
      scheduledDays: result.card.scheduled_days,
      createdAt: now,
    }
  }

  /** Record wall-clock time spent in the panel's flashcard / new-word session. */
  async recordStudyTime(ms, now = Date.now()) {
    const elapsed = clampInt(ms, 0, 4 * 60 * 60 * 1000, 0)
    if (elapsed <= 0) return { recorded: false, today: this.todaySummary(now) }
    await this.updateDaily(now, (d) => {
      d.studyMs += elapsed
      return d
    })
    return { recorded: true, today: this.todaySummary(now) }
  }

  async recordSession(input, now = Date.now()) {
    if (!isObject(input)) throw new CoachError('会话记录格式不正确。')
    const activity = ACTIVITIES.includes(input.activity) ? input.activity : 'mixed'
    const minutes = clampInt(input.minutes, 0, 300, 0)
    const summary = typeof input.summary === 'string' ? input.summary.trim().slice(0, 1000) : ''
    if (!summary) throw new CoachError('请用一句到几句话总结本次学习内容。')
    const cleanWords = (arr) => Array.isArray(arr)
      ? [...new Set(arr.filter((w) => typeof w === 'string').map((w) => dictionary.find(w)?.entry.word ?? w.trim().toLowerCase()).filter(Boolean))].slice(0, 30)
      : []
    const record = {
      id: randomUUID(),
      date: dateKey(now),
      createdAt: now,
      activity,
      minutes,
      summary,
      newWords: cleanWords(input.newWords),
      weakWords: cleanWords(input.weakWords),
      nextStep: typeof input.nextStep === 'string' ? input.nextStep.trim().slice(0, 300) || null : null,
    }
    await this.sessionTable.put(`s_${now}_${record.id.slice(0, 8)}`, record)
    await this.updateDaily(now, (d) => {
      d.sessions += 1
      d.chatMinutes += minutes
      return d
    })
    return { recorded: true, session: record, today: this.todaySummary(now) }
  }

  async lookupWord(word, now = Date.now()) {
    const found = dictionary.find(word)
    if (!found) return { found: false, query: String(word ?? '').slice(0, 60) }
    const entry = found.entry
    const item = this.getItem(entry.word)
    const error = this.errorTable.get(safeKey(entry.word))
    return {
      found: true,
      matchedForm: found.matchedForm,
      query: String(word ?? '').trim(),
      ...this.publicItem(entry, item, now),
      meanings: entry.meanings,
      tags: entry.tags,
      forms: entry.forms || '',
      frequencyRank: entry.freq,
      error: error ? { count: error.count, modes: error.modes, lastAt: iso(error.lastAt), lastWrong: error.lastWrong } : null,
      isKnown: item?.status === 'known',
    }
  }

  async dictionaryPage(input = {}, now = Date.now()) {
    const query = String(input.query ?? '').trim().toLowerCase().slice(0, 60)
    const status = STATUSES.includes(input.status) ? input.status : 'all'
    const tier = TIERS.includes(input.tier) ? input.tier : 'all'
    const pageSize = clampInt(input.pageSize, 10, 100, 30)
    const page = Math.max(1, clampInt(input.page, 1, 100000, 1))
    const matches = []
    for (const entry of dictionary.all()) {
      if (tier !== 'all' && entry.tier !== tier) continue
      if (query && !entry.word.includes(query) && !entry.meanings.join(' ').includes(query)) continue
      const item = this.getItem(entry.word)
      const itemStatus = item?.status ?? 'unseen'
      if (status === 'known' && itemStatus !== 'known') continue
      if (status === 'unseen' && itemStatus !== 'unseen') continue
      if (status === 'learning' && itemStatus !== 'learning') continue
      if (status === 'review' && itemStatus !== 'review') continue
      if (status === 'due' && !(item && item.status !== 'known' && item.card && item.card.due <= now)) continue
      if (status === 'mastered' && !(item && isMastered(item.card))) continue
      matches.push({ entry, item })
    }
    if (query) {
      matches.sort((a, b) => {
        const ax = a.entry.word === query ? 0 : a.entry.word.startsWith(query) ? 1 : 2
        const bx = b.entry.word === query ? 0 : b.entry.word.startsWith(query) ? 1 : 2
        return ax - bx
      })
    }
    const total = matches.length
    const start = (page - 1) * pageSize
    const rows = matches.slice(start, start + pageSize).map(({ entry, item }) => {
      const error = this.errorTable.get(safeKey(entry.word))
      return {
        word: entry.word,
        phonetic: entry.phonetic || '',
        meaning: entry.meanings[0] ?? '',
        tier: entry.tier,
        tierLabel: tierLabel(entry.tier),
        status: item?.status ?? 'unseen',
        state: item?.card ? stateName(item.card) : 'new',
        dueAt: item?.card ? iso(item.card.due) : null,
        dueInMs: item?.card ? item.card.due - now : null,
        mastered: Boolean(item && isMastered(item.card)),
        errorCount: error?.count ?? 0,
      }
    })
    return { total, page, pageSize, pages: Math.max(1, Math.ceil(total / pageSize)), rows }
  }

  async errorList(limit = 200, now = Date.now()) {
    const rows = []
    for (const [, error] of this.errorTable.entries()) {
      const entry = dictionary.get(error.word)
      if (!entry) continue
      const item = this.getItem(error.word)
      rows.push({
        ...this.publicItem(entry, item, now),
        meaning: entry.meanings[0] ?? '',
        errorCount: error.count,
        lastWrong: error.lastWrong,
        lastAt: iso(error.lastAt),
        modes: error.modes,
      })
    }
    rows.sort((a, b) => b.errorCount - a.errorCount || String(b.lastAt).localeCompare(String(a.lastAt)))
    return { total: rows.length, items: rows.slice(0, clampInt(limit, 1, 500, 200)) }
  }

  async progress(days = 14, now = Date.now()) {
    const n = clampInt(days, 7, 90, 14)
    const daily = this.recentDaily(now, n).map((d) => ({
      date: d.date,
      newIntroduced: d.newIntroduced,
      reviewed: d.reviewed,
      ratings: d.ratings,
      correct: d.correct,
      hard: d.hard,
      again: d.again,
      accuracy: accuracyOf(d.ratings, d.again),
      flashMinutes: round1(d.flashMs / 60000),
      chatMinutes: d.chatMinutes,
      studyMinutes: round1((d.studyMs > 0 ? d.studyMs : d.flashMs) / 60000 + d.chatMinutes),
      sessions: d.sessions,
    }))
    const allDaily = this.allDaily()
    let allRatings = 0
    let allAgain = 0
    let allNew = 0
    let allMinutes = 0
    let studyDays = 0
    for (const d of allDaily) {
      allRatings += d.ratings
      allAgain += d.again
      allNew += d.newIntroduced
      allMinutes += (d.studyMs > 0 ? d.studyMs : d.flashMs) / 60000 + d.chatMinutes
      if (d.ratings > 0 || d.newIntroduced > 0 || d.sessions > 0 || d.chatMinutes > 0 || d.studyMs > 0) studyDays += 1
    }
    const vocabulary = this.vocabularyStats(now)
    const errors = await this.errorList(10, now)
    const sessions = []
    for (const [, s] of this.sessionTable.entries()) sessions.push(s)
    sessions.sort((a, b) => b.createdAt - a.createdAt)
    return {
      date: dateKey(now),
      totals: {
        started: vocabulary.started,
        mastered: vocabulary.mastered,
        ratings: allRatings,
        newIntroduced: allNew,
        studyMinutes: round1(allMinutes),
        studyDays,
        accuracy: accuracyOf(allRatings, allAgain),
        streakDays: this.streak(now),
      },
      vocabulary,
      weekly: this.weekly(now),
      daily,
      forecast: this.forecast(now, 7),
      weakWords: errors.items,
      recentSessions: sessions.slice(0, 10).map((s) => ({ ...s })),
      latestDiagnostic: this.latestDiagnostic() ?? null,
    }
  }

  async diagnosticSample(now = Date.now()) {
    const perTier = 10
    const words = []
    for (const tier of TIERS) {
      const candidates = dictionary.byTier(tier).filter((entry) => !this.getItem(entry.word))
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[candidates[i], candidates[j]] = [candidates[j], candidates[i]]
      }
      for (const entry of candidates.slice(0, perTier)) {
        words.push({ ...wordCard(entry, { includeMeanings: true }), tierLabel: tierLabel(entry.tier) })
      }
    }
    return { createdAt: now, words, size: words.length }
  }

  async diagnosticSubmit(answers, now = Date.now()) {
    if (!Array.isArray(answers) || answers.length === 0) throw new CoachError('诊断结果为空。')
    const seen = new Set()
    const stats = {}
    const baselineKnown = {}
    for (const tier of TIERS) {
      stats[tier] = { known: 0, total: 0, totalWords: dictionary.tiers[tier] ?? 0 }
      baselineKnown[tier] = 0
    }
    // Words already marked known before this check (for example by the
    // "skip the 100 most common words" shortcut) are not sampled again; count
    // them as a baseline so the estimate still reflects them.
    for (const item of this.allItems()) {
      if (item.status !== 'known') continue
      const entry = dictionary.get(item.word)
      if (entry && baselineKnown[entry.tier] !== undefined) baselineKnown[entry.tier] += 1
    }
    let answered = 0
    let known = 0
    for (const answer of answers.slice(0, 100)) {
      if (!isObject(answer) || typeof answer.word !== 'string') continue
      const entry = dictionary.find(answer.word)?.entry
      if (!entry || seen.has(entry.word)) continue
      seen.add(entry.word)
      answered += 1
      const isKnown = answer.known === true
      if (isKnown) {
        known += 1
        stats[entry.tier].known += 1
        const existing = this.getItem(entry.word)
        if (!existing) {
          await this.putItem({
            word: entry.word,
            status: 'known',
            card: null,
            introducedAt: null,
            firstSeenAt: null,
            lastReviewedAt: null,
            lastGrade: null,
            exposure: 0,
            source: 'diagnostic',
            knownAt: now,
          })
        }
      }
      stats[entry.tier].total += 1
    }
    if (answered === 0) throw new CoachError('没有识别到有效的诊断单词。')
    let estimate = 0
    for (const tier of TIERS) {
      const s = stats[tier]
      const base = baselineKnown[tier]
      const remaining = Math.max(0, s.totalWords - base)
      estimate += base
      if (s.total > 0) estimate += remaining * (s.known / s.total)
      s.baselineKnown = base
      s.ratio = s.total > 0 ? round1(s.known / s.total * 100) : null
    }
    const record = {
      id: randomUUID(),
      createdAt: now,
      date: dateKey(now),
      answered,
      known,
      estimatedVocab: Math.max(0, Math.min(dictionary.total, Math.round(estimate / 50) * 50)),
      byTier: stats,
    }
    await this.diagnosticTable.put(`d_${now}_${record.id.slice(0, 8)}`, record)
    return {
      ...record,
      newWordOrder: this.newTierOrder(now).map((tier) => ({ tier, label: tierLabel(tier) })),
      note: '这是抽样自评的粗略估计，仅用于确定起点；后续以实际复习表现为准。',
    }
  }

  async updateSettings(input, now = Date.now()) {
    if (!isObject(input)) throw new CoachError('设置格式不正确。')
    const next = { ...this.settings }
    if (input.examDate !== undefined) {
      const examMs = parseDateOnly(input.examDate)
      if (examMs === undefined) throw new CoachError('考试日期格式应为 YYYY-MM-DD。')
      if (examMs < startOfDay(now)) throw new CoachError('考试日期不能早于今天。')
      next.examDate = input.examDate
    }
    if (input.dailyMinutes !== undefined) {
      const n = Number(input.dailyMinutes)
      if (!Number.isInteger(n) || n < 15 || n > 180) throw new CoachError('每日学习时长需在 15–180 分钟之间。')
      next.dailyMinutes = n
    }
    if (input.newLimit !== undefined) {
      const n = Number(input.newLimit)
      if (!Number.isInteger(n) || n < 5 || n > 60) throw new CoachError('每日新词上限需在 5–60 之间。')
      next.newLimit = n
    }
    next.updatedAt = now
    if (next.examDate === this.settings.examDate && next.dailyMinutes === this.settings.dailyMinutes && next.newLimit === this.settings.newLimit) {
      return { unchanged: true, settings: { ...this.settings }, status: this.status(now) }
    }
    await this.settingsTable.put('default', next)
    this.settings = next
    return { unchanged: false, settings: { ...next }, status: this.status(now) }
  }

  /** Clear learner progress while retaining profile settings (used by future reset UI). */
  async resetLearningData(now = Date.now()) {
    for (const name of ['items', 'errors', 'daily', 'sessions', 'diagnostics']) {
      const table = this.domain.table(name)
      const keys = [...table.keys()]
      if (keys.length > 0) await table.deleteMany(keys)
    }
    return { reset: true, resetAt: iso(now) }
  }

  async exportData(now = Date.now()) {
    const tables = {
      settings: { ...this.settings },
      items: Object.fromEntries([...this.itemTable.entries()]),
      errors: Object.fromEntries([...this.errorTable.entries()]),
      daily: Object.fromEntries([...this.dailyTable.entries()]),
      sessions: Object.fromEntries([...this.sessionTable.entries()]),
      diagnostics: Object.fromEntries([...this.diagnosticTable.entries()]),
    }
    return {
      format: 'kaoyan-english-backup',
      version: 1,
      exportedAt: iso(now),
      source: { dictionary: dictionary.meta.source, license: dictionary.meta.license, url: dictionary.meta.sourceUrl },
      tables,
    }
  }
}

export const constants = { DAY_MS, DEFAULT_EXAM_DATE, TIERS, STATUSES, ACTIVITIES, MODES }
