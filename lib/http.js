import { CoachError } from './coach.js'

export const RPC_PATH = '/api/kaoyan-english.rpc'

const json = (value, status = 200) => Response.json(value, {
  status,
  headers: { 'cache-control': 'no-store' },
})

/**
 * Browser panel RPC. The Connection has already authenticated the Peer, and
 * every action delegates to the same EnglishCoach methods the model tools use.
 */
export function registerHttp(ctx, coach) {
  return ctx.connection.fetch.register({
    path: RPC_PATH,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: async (request) => {
      let body
      try {
        body = await request.json()
      } catch {
        return json({ error: { code: 'bad_request', message: '请求格式不正确。' } }, 400)
      }
      if (!body || typeof body !== 'object' || typeof body.action !== 'string') {
        return json({ error: { code: 'bad_request', message: '缺少 action。' } }, 400)
      }
      try {
        const payload = body.payload && typeof body.payload === 'object' ? body.payload : {}
        let result
        switch (body.action) {
          case 'bootstrap':
            result = await coach.bootstrap()
            break
          case 'dueQueue':
            result = await coach.dueQueue(payload.limit ?? 100)
            break
          case 'newQueue':
            result = await coach.newQueue()
            break
          case 'grade':
            if (typeof payload.word !== 'string') throw new CoachError('缺少单词。')
            result = await coach.gradeAnswer({
              word: payload.word,
              rating: payload.rating,
              mode: 'recognition',
              elapsedMs: payload.elapsedMs,
            })
            break
          case 'markKnown':
            if (typeof payload.word !== 'string') throw new CoachError('缺少单词。')
            result = await coach.markKnown(payload.word)
            break
          case 'skipBasics':
            result = await coach.markBasicsKnown(Date.now(), payload.count ?? 100)
            break
          case 'studyTime':
            result = await coach.recordStudyTime(payload.ms)
            break
          case 'unmarkKnown':
            if (typeof payload.word !== 'string') throw new CoachError('缺少单词。')
            result = await coach.unmarkKnown(payload.word)
            break
          case 'lookup':
            if (typeof payload.word !== 'string') throw new CoachError('缺少单词。')
            result = await coach.lookupWord(payload.word)
            break
          case 'dictionary':
            result = await coach.dictionaryPage(payload)
            break
          case 'errors':
            result = await coach.errorList(payload.limit ?? 200)
            break
          case 'progress':
            result = await coach.progress(payload.days ?? 14)
            break
          case 'diagnosticSample':
            result = await coach.diagnosticSample()
            break
          case 'diagnosticSubmit':
            result = await coach.diagnosticSubmit(payload.answers)
            break
          case 'updateSettings': {
            const patch = {}
            for (const key of ['examDate', 'dailyMinutes', 'newLimit']) {
              if (payload[key] !== undefined) patch[key] = payload[key]
            }
            result = await coach.updateSettings(patch)
            break
          }
          case 'export':
            result = await coach.exportData()
            break
          default:
            return json({ error: { code: 'unknown_action', message: `未知操作：${body.action}` } }, 404)
        }
        return json(result)
      } catch (error) {
        const status = error instanceof CoachError ? error.status : 500
        if (status >= 500) {
          ctx.logger?.warn?.(`kaoyan-english: RPC ${body.action} failed: ${String(error)}`)
        }
        return json({
          error: {
            code: error?.code && typeof error.code === 'string' ? error.code : 'internal_error',
            message: error instanceof Error ? error.message : '服务器内部错误。',
          },
        }, status)
      }
    },
  })
}
