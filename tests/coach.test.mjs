import assert from 'node:assert/strict'
import { DOMAIN_SPEC, EnglishCoach, dateKey } from '../lib/coach.js'

class MemoryTable {
  constructor() { this.map = new Map() }
  get(key) { return this.map.get(key) }
  async put(key, value) { this.map.set(key, value) }
  async delete(key) { return this.map.delete(key) }
  deleteMany(keys) { for (const k of keys) this.map.delete(k) }
  entries() { return this.map.entries() }
  keys() { return this.map.keys() }
  size() { return this.map.size }
}

class MemoryDomain {
  constructor() { this.tables = new Map() }
  table(name) { if (!this.tables.has(name)) this.tables.set(name, new MemoryTable()); return this.tables.get(name) }
}

const now = new Date(2026, 11, 30, 10, 0, 0).getTime()

const domain = new MemoryDomain()
const coach = new EnglishCoach(domain)
await coach.init(now)

const boot = await coach.bootstrap(now)
assert.equal(boot.status.examDate, '2027-12-25')
assert.equal(boot.status.daysLeft, 360)
assert.equal(boot.status.phase.id, 'foundation')
assert.equal(boot.status.today.newRemaining, 20)
assert.equal(boot.status.vocabulary.libraryTotal, 5555)

const newQueue = await coach.newQueue(now)
assert.equal(newQueue.items.length, 20)
assert.equal(newQueue.items[0].tier, 'foundation')
assert.equal(newQueue.items[0].isNew, true)

// Grade the first new word and verify a learning item + today stats appear.
const firstWord = newQueue.items[0].word
const g1 = await coach.gradeAnswer({ word: firstWord, rating: 'good', elapsedMs: 4000 }, now)
assert.equal(g1.isNew, true)
assert.equal(g1.status, 'learning')
assert.equal(g1.nextState, 'learning')
const today1 = coach.todaySummary(now)
assert.equal(today1.newIntroduced, 1)
assert.equal(today1.reviewed, 0)
assert.equal(today1.ratings, 1)
assert.equal(today1.correct, 1)
assert.equal(today1.newRemaining, 19)

// The word is no longer offered as new.
const newQueue2 = await coach.newQueue(now + 1000)
assert.equal(newQueue2.items.some((i) => i.word === firstWord), false)

// It becomes due only when its FSRS due time arrives.
assert.equal((await coach.dueQueue(50, now + 1000)).dueTotal, 0)
const dueLater = await coach.dueQueue(50, g1.dueAt ? Date.parse(g1.dueAt) + 1000 : now + 11 * 60_000)
assert.equal(dueLater.dueTotal >= 1, true)

// Grade it with Again: error book, accuracy and reviewed counters update.
const dueWord = dueLater.items[0].word
const dueTime = Date.parse(dueLater.items[0].dueAt) + 1000
const g2 = await coach.gradeAnswer({ word: dueWord, rating: 'again', mode: 'recognition', wrongAnswer: '记错了' }, dueTime)
assert.equal(g2.isNew, false)
const today2 = coach.todaySummary(dueTime)
assert.equal(today2.reviewed, 1)
assert.equal(today2.again, 1)
const errors = await coach.errorList(10, dueTime)
assert.equal(errors.items[0].word, dueWord)
assert.equal(errors.items[0].errorCount, 1)
assert.equal(errors.items[0].lastWrong, '记错了')

// Marking an unseen word as known removes it from future new candidates and does not consume allowance.
const skipWord = newQueue2.items.find((i) => i.word !== firstWord)
const mark = await coach.markKnown(skipWord.word, now + 2000)
assert.equal(mark.status, 'known')
assert.equal(coach.todaySummary(now + 2000).newIntroduced, 1)
assert.equal((await coach.newQueue(now + 2000)).items.some((i) => i.word === skipWord.word), false)

// Lookup resolves inflected forms.
const lookup = await coach.lookupWord('abandoned', now)
assert.equal(lookup.found, true)
assert.equal(lookup.word, 'abandon')
assert.equal(lookup.matchedForm, true)

// Session recording is persisted and counted.
const session = await coach.recordSession({ activity: 'reading', minutes: 12, summary: '读了一篇短文，三题对两题。', newWords: ['abandon'], weakWords: ['abandon'], nextStep: '明天复习 abandon' }, now + 3000)
assert.equal(session.recorded, true)
assert.equal(coach.todaySummary(now + 3000).sessions, 1)
assert.equal(coach.todaySummary(now + 3000).chatMinutes, 12)

// Updates validate ranges and persist.
await assert.rejects(() => coach.updateSettings({ newLimit: 2 }))
const upd = await coach.updateSettings({ dailyMinutes: 45, newLimit: 25 }, now + 4000)
assert.equal(upd.settings.dailyMinutes, 45)
assert.equal(upd.settings.newLimit, 25)
assert.equal(coach.status(now + 4000).today.newAllowance.baseLimit, 25)

// Diagnostic sample and submit.
const sample = await coach.diagnosticSample(now + 5000)
assert.equal(sample.size > 0, true)
const answers = sample.words.map((w, idx) => ({ word: w.word, known: idx < 5 }))
const diag = await coach.diagnosticSubmit(answers, now + 6000)
assert.equal(diag.answered, sample.size)
assert.equal(diag.known, 5)
assert.equal(diag.estimatedVocab > 0, true)
assert.equal(coach.latestDiagnostic().id, diag.id)

// Progress shape.
const progress = await coach.progress(14, now + 7000)
assert.equal(progress.daily.length, 14)
assert.equal(progress.totals.started >= 1, true)
assert.equal(progress.weekly.newIntroduced >= 1, true)
assert.equal(Array.isArray(progress.forecast), true)

// Export contains every table.
const backup = await coach.exportData(now + 8000)
assert.equal(backup.format, 'kaoyan-english-backup')
assert.equal(backup.tables.items[firstWord] !== undefined, true)

// Domain spec table names and parser smoke checks.
assert.deepEqual(Object.keys(DOMAIN_SPEC.tables).sort(), ['daily', 'diagnostics', 'errors', 'items', 'sessions', 'settings'])
assert.equal(typeof DOMAIN_SPEC.tables.items.valueSchema.parse({ word: 'the', status: 'known' }), 'object')
assert.equal(dateKey(now), '2026-12-30')

console.log('coach tests passed')
