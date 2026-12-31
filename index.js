/**
 * Host half of the 考研英语二词汇教练 bundle.
 *
 * The plugin owns durable learner data in the `kaoyan_english` storage domain
 * and exposes one EnglishCoach service through model tools and the browser RPC.
 */
import { DOMAIN_SPEC, EnglishCoach } from './lib/coach.js'
import { registerHttp } from './lib/http.js'
import { registerTools } from './lib/tools.js'
import { SKILL_CONTENT, SKILL_DESCRIPTION, SKILL_NAME, SKILL_WHEN_TO_USE } from './lib/skill.js'

export const name = 'kaoyan-english-coach-host'
export const inject = ['tools', 'skills', 'systemPrompt', 'storageDomain', 'connection']

const PROMPT_SECTION = `## 考研英语二词汇教练插件
本机已安装「考研英语二 · 词汇教练」插件。用户提到考研英语、背单词、复习英语、英语小测、英语阅读或英语学习计划时，先用 skill 工具加载 kaoyan-english-coach，再按其中流程操作。用户的学习进度、到期词、错词和学习记录只以 english_* 工具返回的插件数据为准，不要根据当前对话历史推测；需要取词、记录评分或记录学习会话时使用对应工具。`

export async function apply(ctx) {
  const domain = await ctx.storageDomain.open(DOMAIN_SPEC)
  ctx.effect(() => () => domain.close(), 'kaoyan-english: close domain')

  const coach = new EnglishCoach(domain)
  await coach.init()

  registerTools(ctx, coach)

  ctx.effect(() => ctx.skills.register({
    name: SKILL_NAME,
    description: SKILL_DESCRIPTION,
    whenToUse: SKILL_WHEN_TO_USE,
    content: SKILL_CONTENT,
    invocation: { modelInvocable: true, userInvocable: false },
  }), 'kaoyan-english: coach skill')

  ctx.effect(() => ctx.systemPrompt.section({
    name: 'kaoyan-english:coach',
    order: 500,
    text: PROMPT_SECTION,
    retirement: '考研英语二词汇教练插件已卸载，其学习指令不再适用。',
  }), 'kaoyan-english: system prompt')

  ctx.effect(() => registerHttp(ctx, coach), 'kaoyan-english: panel RPC')

  ctx.logger?.info?.(`kaoyan-english: ready (${coach.allItems().length} learned items, ${coach.daysLeft()} days to exam)`)
}
