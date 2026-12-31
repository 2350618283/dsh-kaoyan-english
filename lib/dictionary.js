import { readFileSync } from 'node:fs'

const DATA_URL = new URL('../data/words.json', import.meta.url)

function normalizeWord(value) {
  return String(value ?? '').trim().toLowerCase()
}

function buildState() {
  const raw = JSON.parse(readFileSync(DATA_URL, 'utf8'))
  const words = raw.words
  const wordMap = new Map()
  const formIndex = new Map()
  for (const entry of words) wordMap.set(entry.word, entry)
  // ECDICT's `exchange` field contains inflected forms such as
  // "d:abandoned/p:abandoned/i:abandoning/3:abandons". Map them back to the
  // base word so lookups from reading passages still resolve.
  for (const entry of words) {
    if (!entry.forms) continue
    for (const part of entry.forms.split('/')) {
      const idx = part.indexOf(':')
      if (idx < 0) continue
      const form = part.slice(idx + 1).trim().toLowerCase()
      if (form.length < 3 || !/^[a-z][a-z'-]+$/.test(form)) continue
      if (!wordMap.has(form) && !formIndex.has(form)) formIndex.set(form, entry.word)
    }
  }
  return { raw, words, wordMap, formIndex }
}

let state = buildState()

/** Re-read the bundled dataset (called once per plugin activation, also refreshes HMR edits). */
export function reloadDictionary() {
  state = buildState()
  return state.raw.meta
}

export const dictionary = {
  get meta() { return state.raw.meta },
  get total() { return state.words.length },
  get tiers() { return state.raw.meta.tiers },
  all() {
    return state.words
  },
  /** Exact word, then an inflected-form fallback. */
  find(input) {
    const key = normalizeWord(input)
    if (!key) return undefined
    const direct = state.wordMap.get(key)
    if (direct) return { entry: direct, matchedForm: false }
    const base = state.formIndex.get(key)
    if (base) {
      const entry = state.wordMap.get(base)
      if (entry) return { entry, matchedForm: true }
    }
    return undefined
  },
  get(input) {
    return this.find(input)?.entry
  },
  has(input) {
    return this.find(input) !== undefined
  },
  normalize: normalizeWord,
  byTier(tier) {
    return state.words.filter((w) => w.tier === tier)
  },
}

/** Plain word card safe for RPC/tool output. */
export function wordCard(entry, { includeMeanings = true } = {}) {
  const card = {
    word: entry.word,
    phonetic: entry.phonetic || '',
    tier: entry.tier,
    freq: entry.freq,
  }
  if (includeMeanings) card.meanings = entry.meanings
  return card
}

export function tierLabel(tier) {
  return tier === 'foundation' ? '基础补漏' : tier === 'core' ? '常用核心' : '大纲扩展'
}
