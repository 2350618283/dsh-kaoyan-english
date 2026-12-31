import assert from 'node:assert/strict'
import { gradeCard, newCard, isMastered, normalizeRating, State } from '../lib/srs.js'

const now = Date.UTC(2026, 11, 30, 8, 0, 0)

const first = gradeCard(null, 'good', now)
assert.equal(first.rating, 'good')
assert.ok(first.card.due > now, 'first review must be scheduled later')
assert.equal(first.card.reps, 1)
assert.equal(first.card.state, State.Learning, 'first Good stays in a short learning step')
assert.equal(first.log.state, 'new', 'the log records the state before the rating')

const second = gradeCard(first.card, 'again', first.card.due)
assert.equal(second.card.lapses >= 0, true)
assert.ok(second.card.due > first.card.due, 'again reschedules forward')

assert.equal(normalizeRating('Good'), 'good')
assert.equal(normalizeRating(4), 'easy')
assert.equal(normalizeRating(1), 'again')
assert.throws(() => normalizeRating('meh'))
assert.equal(isMastered(newCard(now)), false)

// A long-interval review card is considered mastered for progress display.
const mastered = { ...newCard(now), state: State.Review, stability: 45, scheduled_days: 45 }
assert.equal(isMastered(mastered), true)

console.log('srs tests passed')
