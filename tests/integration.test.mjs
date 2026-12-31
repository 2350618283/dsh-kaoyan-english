import assert from 'node:assert/strict'
import { DOMAIN_SPEC, EnglishCoach } from '../lib/coach.js'
import { registerTools } from '../lib/tools.js'
import { registerHttp, RPC_PATH } from '../lib/http.js'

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

async function makeCoach() {
  const coach = new EnglishCoach(new MemoryDomain())
  await coach.init()
  return coach
}

// ----- Tool registration and execution -----
const tools = []
const effects = []
const toolCtx = {
  tools: { register(def) { tools.push(def); return () => {} } },
  effect(fn) { const dispose = fn(); effects.push(dispose); return dispose },
}
const coach = await makeCoach()
registerTools(toolCtx, coach)
assert.equal(tools.length, 7)
for (const def of tools) {
  assert.equal(def.parameters.type, 'object')
  assert.equal(def.output.schema.type, 'object')
  assert.equal(typeof def.output.render, 'function')
  assert.equal(typeof def.execute, 'function')
}
const byName = Object.fromEntries(tools.map((t) => [t.name, t]))
assert.deepEqual(Object.keys(byName).sort(), [
  'english_plan', 'english_progress', 'english_record_answer', 'english_record_session',
  'english_status', 'english_targets', 'english_word',
])

const status = await byName.english_status.execute({})
assert.equal(status.vocabulary.libraryTotal, 5555)
const targets = await byName.english_targets.execute({ kind: 'new', limit: 2 })
assert.equal(targets.items.length, 2)
const grade = await byName.english_record_answer.execute({ answers: [{ word: targets.items[0].word, rating: 'good' }, { word: targets.items[1].word, rating: 'again', mode: 'recognition', wrongAnswer: '不知道' }] })
assert.equal(grade.recorded, 2)
assert.equal(grade.failed, 0)
const lookup = await byName.english_word.execute({ word: 'abandoned' })
assert.equal(lookup.word, 'abandon')
assert.equal(lookup.matchedForm, true)
const plan = await byName.english_plan.execute({ action: 'update', newLimit: 18 })
assert.equal(plan.settings.newLimit, 18)
const session = await byName.english_record_session.execute({ activity: 'reading', minutes: 8, summary: '测试会话：读了一段短文。', newWords: ['abandon'], weakWords: ['the'], nextStep: '继续复习' })
assert.equal(session.recorded, true)
const progress = await byName.english_progress.execute({ days: 7 })
assert.equal(progress.daily.length, 7)
assert.equal(progress.totals.newIntroduced, 2)
// Output schema/render smoke test.
const rendered = byName.english_status.output.render({}, status)
assert.equal(rendered[0].type, 'text')
assert.equal(JSON.parse(rendered[0].text).examDate, '2027-12-25')

// ----- RPC route registration and actions -----
const routes = []
const httpCtx = {
  connection: { fetch: { register(route) { routes.push(route); return () => {} } } },
  logger: { warn() {} },
}
const coach2 = await makeCoach()
registerHttp(httpCtx, coach2)
assert.equal(routes.length, 1)
assert.equal(routes[0].path, RPC_PATH)
assert.deepEqual(routes[0].methods, ['POST'])
const route = routes[0]
const call = async (body) => {
  const request = new Request('http://127.0.0.1/api/kaoyan-english.rpc', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const response = await route.fetch(request)
  return { status: response.status, body: await response.json() }
}
const boot = await call({ action: 'bootstrap' })
assert.equal(boot.status, 200)
assert.equal(boot.body.status.vocabulary.libraryTotal, 5555)
assert.equal(boot.body.status.today.newAllowance.remaining, 20)

const bad = await call({ action: 'wat' })
assert.equal(bad.status, 404)
assert.equal(bad.body.error.code, 'unknown_action')
const badJson = await route.fetch(new Request('http://127.0.0.1/api/kaoyan-english.rpc', { method: 'POST', body: 'not json' }))
assert.equal(badJson.status, 400)

const nq = await call({ action: 'newQueue' })
assert.equal(nq.body.items.length, 20)
const first = nq.body.items[0]
const graded = await call({ action: 'grade', payload: { word: first.word, rating: 'good', elapsedMs: 1200 } })
assert.equal(graded.status, 200)
assert.equal(graded.body.isNew, true)
const skipped = await call({ action: 'markKnown', payload: { word: nq.body.items[1].word } })
assert.equal(skipped.body.status, 'known')
const boot2 = await call({ action: 'bootstrap' })
assert.equal(boot2.body.status.vocabulary.started, 1)
assert.equal(boot2.body.status.today.newIntroduced, 1)
assert.equal(boot2.body.status.today.newAllowance.remaining, 19)
const words = await call({ action: 'dictionary', payload: { query: 'abandon', status: 'all', tier: 'all', page: 1, pageSize: 10 } })
assert.equal(words.body.rows[0].word, 'abandon')
const errors = await call({ action: 'errors' })
assert.equal(errors.status, 200)
const settings = await call({ action: 'updateSettings', payload: { dailyMinutes: 45 } })
assert.equal(settings.status, 200)
assert.equal(settings.body.settings.dailyMinutes, 45)
const badSettings = await call({ action: 'updateSettings', payload: { newLimit: 1 } })
assert.equal(badSettings.status, 400)
const exported = await call({ action: 'export' })
assert.equal(exported.body.format, 'kaoyan-english-backup')
const diag = await call({ action: 'diagnosticSample' })
assert.equal(diag.body.words.length > 0, true)
const diagSubmit = await call({ action: 'diagnosticSubmit', payload: { answers: diag.body.words.slice(0, 4).map((w, i) => ({ word: w.word, known: i % 2 === 0 })) } })
assert.equal(diagSubmit.status, 200)
assert.equal(diagSubmit.body.answered, 4)
const basics = await call({ action: 'skipBasics', payload: { count: 100 } })
assert.equal(basics.status, 200)
assert.equal(basics.body.marked, 100)
const time = await call({ action: 'studyTime', payload: { ms: 120000 } })
assert.equal(time.status, 200)
assert.equal(time.body.recorded, true)
assert.equal(time.body.today.studyMinutes >= 2, true)

console.log('integration tests passed')
