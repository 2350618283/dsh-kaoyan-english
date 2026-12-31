import assert from 'node:assert/strict'
import { EnglishCoach } from '../lib/coach.js'
import { dictionary } from '../lib/dictionary.js'

class MemoryTable {
  constructor() { this.map = new Map() }
  get(key) { return this.map.get(key) }
  async put(key, value) { this.map.set(key, value) }
  async delete(key) { return this.map.delete(key) }
  async deleteMany(keys) { for (const k of keys) this.map.delete(k) }
  entries() { return this.map.entries() }
  keys() { return this.map.keys() }
}
class MemoryDomain {
  constructor() { this.tables = new Map() }
  table(name) { if (!this.tables.has(name)) this.tables.set(name, new MemoryTable()); return this.tables.get(name) }
}

// Curated exam-first senses for high-frequency function words must stay stable.
assert.match(dictionary.get('can').meanings[0], /^aux\./)
assert.match(dictionary.get('will').meanings[0], /^aux\./)
assert.match(dictionary.get('even').meanings[0], /^adv\./)
assert.match(dictionary.get('can').meanings.join(' '), /能/)
assert.match(dictionary.get('will').meanings.join(' '), /将/)
assert.match(dictionary.get('even').meanings.join(' '), /甚至/)

const now = new Date(2026, 11, 30, 10, 0, 0).getTime()

const coach = new EnglishCoach(new MemoryDomain())
await coach.init(now)
assert.deepEqual(coach.newTierOrder(now), ['foundation', 'core', 'extended'])
const before = await coach.newQueue(now)
assert.equal(before.items[0].word, 'the')

// The onboarding shortcut clears the 100 most frequent foundation words.
const skipped = await coach.markBasicsKnown(now)
assert.equal(skipped.marked, 100)
assert.equal(coach.status(now).vocabulary.known, 100)
// A second call continues with the next unseen foundation words instead of
// re-counting the already skipped prefix.
const skippedAgain = await coach.markBasicsKnown(now + 1000)
assert.equal(skippedAgain.marked, 100)
assert.equal(coach.status(now).vocabulary.known, 200)
assert.equal(coach.status(now).vocabulary.byTier.foundation.known, 200)
// Wall-clock study time is separate from per-card answer time.
const recorded = await coach.recordStudyTime(5 * 60 * 1000, now + 2000)
assert.equal(recorded.recorded, true)
assert.equal(coach.todaySummary(now + 2000).studyMinutes, 5)
const after = await coach.newQueue(now)
assert.notEqual(after.items[0].word, 'the')
assert.equal(after.items[0].tier, 'foundation')
assert.equal(after.items.length, 20)

// A placement check can move a foundation-phase learner to the core tier,
// and sample words marked known are removed from the new queue.
const sample = await coach.diagnosticSample(now)
assert.equal(sample.words.length > 0, true)
const answers = sample.words.map((w, i) => ({ word: w.word, known: i % 2 === 0 }))
const diag = await coach.diagnosticSubmit(answers, now)
assert.equal(diag.estimatedVocab >= 2000, true)
assert.equal(coach.newTierOrder(now)[0], 'core')
const coreQueue = await coach.newQueue(now)
assert.equal(coreQueue.items[0].tier, 'core')
assert.equal(sample.words.some((w, i) => i % 2 === 0 && coach.getItem(w.word)?.status === 'known'), true)

console.log('adaptation tests passed')
