import { CoachError } from './coach.js'
import { dictionary, wordCard, tierLabel } from './dictionary.js'

const ANY_OBJECT_OUTPUT = {
  schema: { type: 'object', additionalProperties: true },
  render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
}

function tool(name, description, parameters, execute) {
  return {
    name,
    description,
    parameters: {
      type: 'object',
      properties: parameters.properties ?? {},
      ...(parameters.required ? { required: parameters.required } : {}),
      additionalProperties: false,
    },
    output: ANY_OBJECT_OUTPUT,
    execute: async (args) => execute(args ?? {}),
  }
}

const empty = () => ({ type: 'object', properties: {}, additionalProperties: false })

/** Register the model-facing tools over one shared EnglishCoach instance. */
export function registerTools(ctx, coach) {
  // ToolsService.register() attaches to the service's own context, so each
  // returned disposer is claimed by this plugin's effect scope.
  const disposers = {
    push(dispose) {
      if (typeof dispose === 'function') ctx.effect(() => dispose, 'kaoyan-english: tool registration')
      return undefined
    },
  }

  disposers.push(ctx.tools.register(tool(
    'english_status',
    '查看考研英语词汇学习状态：考试倒计时、当前阶段、今日新词/复习进度、到期数量、正确率、薄弱项和下一步建议。开始、续学或回答“我学到哪了”之前先调用。',
    empty(),
    async () => coach.status(),
  )))

  disposers.push(ctx.tools.register(tool(
    'english_targets',
    '从插件取出当前要练的词。kind=due 取到期复习词，new 取今日新词候选，weak 取错误最多的薄弱词，mixed 取到期词并补薄弱词。用于生成小测、造句或短文；练完用 english_record_answer 记录评分。',
    {
      properties: {
        kind: { type: 'string', enum: ['due', 'new', 'weak', 'mixed'], description: '要取的词类型。优先 due，其次 new/weak。' },
        limit: { type: 'integer', description: '返回词条数，1–20，默认 10。' },
      },
      required: ['kind'],
    },
    async (args) => {
      const kind = ['due', 'new', 'weak', 'mixed'].includes(args.kind) ? args.kind : 'due'
      const limit = Math.max(1, Math.min(20, Number.isFinite(Number(args.limit)) ? Math.round(Number(args.limit)) : 10))
      const now = Date.now()
      if (kind === 'new') {
        const q = await coach.newQueue(now)
        return {
          kind,
          items: q.items.slice(0, limit),
          remainingToday: q.remaining,
          newAllowance: q.newAllowance,
          note: '这些词今天还可新学；记录评分时如果评分 again/hard 会进入短间隔复习。',
        }
      }
      if (kind === 'due') {
        const q = await coach.dueQueue(limit, now)
        return { kind, items: q.items, dueTotal: q.dueTotal, newRemaining: q.newRemaining, note: '这些词已到期，先复习；记录评分后插件会计算下次复习时间。' }
      }
      if (kind === 'weak') {
        const errors = await coach.errorList(200, now)
        const items = []
        for (const e of errors.items) {
          if (items.length >= limit) break
          const entry = dictionary.get(e.word)
          if (!entry) continue
          items.push({ ...wordCard(entry), status: e.status, dueAt: e.dueAt, errorCount: e.errorCount, lastWrong: e.lastWrong })
        }
        return { kind, items, weakTotal: errors.total }
      }
      const q = await coach.dueQueue(limit, now)
      const items = [...q.items]
      if (items.length < limit) {
        const errors = await coach.errorList(200, now)
        const seen = new Set(items.map((i) => i.word))
        for (const e of errors.items) {
          if (items.length >= limit) break
          if (seen.has(e.word)) continue
          const entry = dictionary.get(e.word)
          if (!entry) continue
          items.push({ ...wordCard(entry), status: e.status, dueAt: e.dueAt, errorCount: e.errorCount, lastWrong: e.lastWrong })
        }
      }
      return { kind, items, dueTotal: q.dueTotal, newRemaining: q.newRemaining }
    },
  )))

  disposers.push(ctx.tools.register(tool(
    'english_word',
    '查询一个英文词的词卡、你在插件里的学习状态和错误记录。写作/阅读中用户问“这个词是什么意思、我背过吗”时使用；也支持复数、过去式等变形回查原形。',
    {
      properties: { word: { type: 'string', description: '英文单词或它的变形。' } },
      required: ['word'],
    },
    async (args) => {
      if (typeof args.word !== 'string' || !args.word.trim()) throw new CoachError('word 不能为空。')
      return coach.lookupWord(args.word.trim())
    },
  )))

  disposers.push(ctx.tools.register(tool(
    'english_record_answer',
    '把一次小测/问答的结果写回插件，更新 FSRS 复习时间、今日统计和错题本。answers 每项：word、rating（again=忘了，hard=模糊，good=认识，easy=秒会），可带 mode（题型）和 wrongAnswer。新词第一次评分会占用当天新词额度；一次最多 20 条。',
    {
      properties: {
        answers: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              word: { type: 'string', description: '词库中的单词（原形或变形，按原形记录）。' },
              rating: { type: 'string', enum: ['again', 'hard', 'good', 'easy'] },
              mode: { type: 'string', enum: ['recognition', 'context', 'cloze', 'spelling', 'listening', 'speaking', 'equiz', 'other'] },
              wrongAnswer: { type: 'string', description: '用户答错时的原话，便于错题本回顾。' },
              elapsedMs: { type: 'integer', description: '作答耗时（毫秒），可省略。' },
            },
            required: ['word', 'rating'],
            additionalProperties: false,
          },
        },
      },
      required: ['answers'],
    },
    async (args) => {
      if (!Array.isArray(args.answers) || args.answers.length === 0) throw new CoachError('answers 至少需要一条记录。')
      const batch = args.answers.slice(0, 20)
      const results = []
      const failed = []
      for (const item of batch) {
        try {
          const result = await coach.gradeAnswer({
            word: item.word,
            rating: item.rating,
            mode: item.mode,
            wrongAnswer: item.wrongAnswer,
            elapsedMs: item.elapsedMs,
          })
          results.push(result)
        } catch (error) {
          failed.push({ word: item?.word ?? null, error: error instanceof Error ? error.message : String(error) })
        }
      }
      return {
        recorded: results.length,
        failed: failed.length,
        results,
        errors: failed,
        truncated: args.answers.length > batch.length,
        today: coach.todaySummary(),
      }
    },
  )))

  disposers.push(ctx.tools.register(tool(
    'english_record_session',
    '记录一次 AI 对话练习（阅读、词汇巩固、听力、口语、写作或混合），写入插件会话记录和今日时长。结束时调用一次，summary 要写清练了什么、用户表现和下一步。',
    {
      properties: {
        activity: { type: 'string', enum: ['vocabulary', 'review', 'reading', 'listening', 'speaking', 'writing', 'mixed'] },
        minutes: { type: 'integer', description: '本次练习时长（分钟），0–300。' },
        summary: { type: 'string', description: '简短总结：练了什么、表现如何、发现的问题。' },
        newWords: { type: 'array', items: { type: 'string' }, description: '本次接触的新词原形，最多 30 个。' },
        weakWords: { type: 'array', items: { type: 'string' }, description: '本次暴露出的薄弱词，最多 30 个。' },
        nextStep: { type: 'string', description: '下次建议。' },
      },
      required: ['activity', 'minutes', 'summary'],
    },
    async (args) => coach.recordSession(args),
  )))

  disposers.push(ctx.tools.register(tool(
    'english_progress',
    '查看一段时间的学习统计和周报：新学词数、复习量、正确率、每日时长、层级进度、到期预测、错词和最近会话。用于周复盘或用户问进度时。',
    {
      properties: { days: { type: 'integer', description: '统计天数，7–90，默认 14。' } },
    },
    async (args) => {
      const days = Number.isFinite(Number(args.days)) ? Number(args.days) : 14
      const progress = await coach.progress(days)
      progress.tierLabels = Object.fromEntries(['foundation', 'core', 'extended'].map((t) => [t, tierLabel(t)]))
      return progress
    },
  )))

  disposers.push(ctx.tools.register(tool(
    'english_plan',
    '查看或修改学习计划。action=get 返回考试日期、每日时长、新词上限和当前阶段；action=update 只能修改用户明确要求改的 examDate / dailyMinutes / newLimit。不要擅自替用户改变计划。',
    {
      properties: {
        action: { type: 'string', enum: ['get', 'update'] },
        examDate: { type: 'string', description: 'YYYY-MM-DD，仅 update 时使用。' },
        dailyMinutes: { type: 'integer', description: '每日学习分钟数 15–180，仅 update 时使用。' },
        newLimit: { type: 'integer', description: '每日新词上限 5–60，仅 update 时使用。' },
      },
      required: ['action'],
    },
    async (args) => {
      if (args.action === 'get') {
        const s = coach.status()
        return { settings: s.settings, daysLeft: s.daysLeft, phase: s.phase, newAllowance: s.today.newAllowance, vocabulary: { started: s.vocabulary.started, mastered: s.vocabulary.mastered, libraryTotal: s.vocabulary.libraryTotal } }
      }
      if (args.action === 'update') {
        const patch = {}
        if (args.examDate !== undefined) patch.examDate = args.examDate
        if (args.dailyMinutes !== undefined) patch.dailyMinutes = args.dailyMinutes
        if (args.newLimit !== undefined) patch.newLimit = args.newLimit
        if (Object.keys(patch).length === 0) throw new CoachError('update 至少需要 examDate、dailyMinutes 或 newLimit 之一。')
        const result = await coach.updateSettings(patch)
        return { updated: !result.unchanged, settings: result.settings, daysLeft: result.status.daysLeft, phase: result.status.phase, newAllowance: result.status.today.newAllowance }
      }
      throw new CoachError('action 只能是 get 或 update。')
    },
  )))

  return disposers
}
