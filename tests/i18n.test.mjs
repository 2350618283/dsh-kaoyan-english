import assert from 'node:assert/strict'
import fs from 'node:fs'

const src = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')
const zi = src.indexOf('const zh = {')
const ei = src.indexOf('const en = {')
const ci = src.indexOf('const CSS = `')
assert.ok(zi > 0 && ei > zi && ci > ei, 'locale blocks must be discoverable')
const zhText = src.slice(zi, ei)
const enText = src.slice(ei, ci)
const keysOf = (text) => {
  const keys = []
  const re = /^      '([^']+)':/gm
  let m
  while ((m = re.exec(text))) keys.push(m[1])
  return keys
}
const zhKeys = keysOf(zhText)
const enKeys = keysOf(enText)
assert.equal(new Set(zhKeys).size, zhKeys.length, 'zh keys are unique')
assert.equal(new Set(enKeys).size, enKeys.length, 'en keys are unique')
assert.deepEqual([...zhKeys].sort(), [...enKeys].sort(), 'zh and en dictionaries cover the same keys')

const used = new Set()
const re = /(?<![A-Za-z])t\('([a-zA-Z0-9_.]+)'\)/g
let m
while ((m = re.exec(src))) used.add(m[1])
const zhSet = new Set(zhKeys)
const missing = [...used].filter((k) => !zhSet.has(k))
assert.deepEqual(missing, [], 'every static t(key) call has a bundled Chinese key')
// Dynamic families referenced in components.
for (const tier of ['foundation', 'core', 'extended']) {
  assert.ok(zhSet.has('tier.' + tier))
  assert.ok(zhSet.has('progress.tier' + tier.charAt(0).toUpperCase() + tier.slice(1)))
}
for (const phase of ['foundation', 'core', 'reading', 'sprint', 'final']) {
  assert.ok(zhSet.has('phase.' + phase + '.name'))
  assert.ok(zhSet.has('phase.' + phase + '.goal'))
}
for (const activity of ['vocabulary', 'review', 'reading', 'listening', 'speaking', 'writing', 'mixed']) {
  assert.ok(zhSet.has('activity.' + activity))
}
for (const status of ['unseen', 'learning', 'review', 'known', 'due', 'mastered']) {
  assert.ok(zhSet.has('status.' + status) || zhSet.has(status === 'due' ? 'due.label' : status === 'mastered' ? 'mastered.label' : 'status.' + status))
}
console.log('i18n tests passed')
