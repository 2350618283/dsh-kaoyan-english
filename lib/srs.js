import { createEmptyCard, fsrs, Rating, State } from './vendor/ts-fsrs.mjs'

/**
 * Pure FSRS scheduling helpers. The plugin stores serialized cards with
 * millisecond timestamps; no database or clock dependency lives here.
 */
export const scheduler = fsrs({
  request_retention: 0.9,
  enable_fuzz: true,
  enable_short_term: true,
  maximum_interval: 365,
  learning_steps: ['1m', '10m'],
  relearning_steps: ['10m'],
})

export const RATING_KEYS = ['again', 'hard', 'good', 'easy']
export const RATING_LABELS = {
  again: '忘了',
  hard: '模糊',
  good: '认识',
  easy: '秒会',
}
export const STATE_LABELS = {
  [State.New]: 'new',
  [State.Learning]: 'learning',
  [State.Review]: 'review',
  [State.Relearning]: 'relearning',
}

const RATING_BY_KEY = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
}
const KEY_BY_RATING = {
  [Rating.Again]: 'again',
  [Rating.Hard]: 'hard',
  [Rating.Good]: 'good',
  [Rating.Easy]: 'easy',
}

/** Normalize a rating given as key, number 1..4, or Rating enum. */
export function normalizeRating(value) {
  if (typeof value === 'number') {
    if (value === 4) return 'easy'
    if (value === 3) return 'good'
    if (value === 2) return 'hard'
    if (value === 1 || value === 0) return 'again'
    throw new Error('rating must be again|hard|good|easy')
  }
  const key = String(value ?? '').toLowerCase()
  if (!(key in RATING_BY_KEY)) throw new Error('rating must be again|hard|good|easy')
  return key
}

export function serializeCard(card) {
  return {
    due: card.due.getTime(),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: card.elapsed_days,
    scheduled_days: card.scheduled_days,
    learning_steps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    last_review: card.last_review ? card.last_review.getTime() : null,
  }
}

export function deserializeCard(stored) {
  return {
    due: new Date(stored.due),
    stability: stored.stability,
    difficulty: stored.difficulty,
    elapsed_days: stored.elapsed_days ?? 0,
    scheduled_days: stored.scheduled_days ?? 0,
    learning_steps: stored.learning_steps ?? 0,
    reps: stored.reps ?? 0,
    lapses: stored.lapses ?? 0,
    state: stored.state ?? 0,
    ...(stored.last_review ? { last_review: new Date(stored.last_review) } : {}),
  }
}

export function newCard(now = Date.now()) {
  return serializeCard(createEmptyCard(new Date(now)))
}

/** Apply one FSRS rating to a stored card (or a brand-new card when null). */
export function gradeCard(storedCard, ratingInput, now = Date.now()) {
  const ratingKey = normalizeRating(ratingInput)
  const card = storedCard ? deserializeCard(storedCard) : createEmptyCard(new Date(now))
  const result = scheduler.next(card, new Date(now), RATING_BY_KEY[ratingKey])
  return {
    rating: ratingKey,
    card: serializeCard(result.card),
    log: {
      rating: ratingKey,
      state: STATE_LABELS[result.log.state] ?? String(result.log.state),
      due: result.log.due.getTime(),
      review: result.log.review.getTime(),
      scheduled_days: result.log.scheduled_days,
    },
  }
}

export function isMastered(storedCard) {
  if (!storedCard) return false
  return storedCard.state === State.Review && (storedCard.stability >= 30 || storedCard.scheduled_days >= 30)
}

export function stateName(storedCard) {
  if (!storedCard) return 'new'
  return STATE_LABELS[storedCard.state] ?? 'learning'
}

export function intervalLabel(storedCard) {
  if (!storedCard) return ''
  const ms = storedCard.due - Date.now()
  if (ms <= 0) return '现在'
  const minutes = Math.round(ms / 60000)
  if (minutes < 60) return `${minutes} 分钟后`
  const hours = Math.round(minutes / 60)
  if (hours < 48) return `${hours} 小时后`
  return `${Math.round(hours / 24)} 天后`
}

export { State, Rating }
