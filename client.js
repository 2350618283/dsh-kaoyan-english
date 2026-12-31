/**
 * Client half: a root-scoped "考研英语" panel opened from the left sidebar.
 * React comes from the Host module table; no Harness Client package is imported.
 */
globalThis.__ModuleLoader__.load({
  id: 'dsh-kaoyan-english-coach',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useCallback, useRef, useMemo } = React
    const NS = 'kaoyanEnglish'
    const PANEL_ID = 'kaoyan-english'
    const RPC_PATH = '/api/kaoyan-english.rpc'

    const zh = {
      'panel.title': '考研英语',
      'page.title': '考研英语二 · 词汇教练',
      'page.subtitle': '分层词库 · 间隔重复 · 学习进度看得见',
      'common.loading': '正在加载学习状态…',
      'common.loadError': '加载学习状态失败',
      'common.retry': '重试',
      'common.refresh': '刷新',
      'common.back': '返回',
      'common.save': '保存设置',
      'common.saving': '保存中…',
      'common.close': '关闭',
      'common.error': '操作失败',
      'common.minutes': '分钟',
      'common.days': '天',
      'common.words': '词',
      'tab.today': '今日',
      'tab.vocab': '词库',
      'tab.errors': '错题本',
      'tab.progress': '进度',
      'tab.settings': '设置',
      'phase.foundation.name': '基础补漏期',
      'phase.foundation.goal': '先把高频基础词和最简单句子的骨架补齐，按你的节奏稳定学习。',
      'phase.core.name': '常用核心期',
      'phase.core.goal': '主攻常用核心词，用短句、完形填空和短文让词义进入语境。',
      'phase.reading.name': '阅读强化期',
      'phase.reading.goal': '词汇转为阅读能力：真题句子、题干选项词、翻译和写作高频词。',
      'phase.sprint.name': '冲刺期',
      'phase.sprint.goal': '减少大面积开新词，主攻高频词、错词和成体系的小测。',
      'phase.final.name': '考前收口期',
      'phase.final.goal': '只复习高频词、错词和写作高频词，保持每天短时回顾的手感。',
      'today.countdownSuffix': '天后 · 考试日期',
      'today.currentPhase': '当前阶段',
      'today.nextAction': '下一步',
      'today.newStart': '新词起点',
      'today.throttleGeneric': '系统已根据到期量或近期正确率自动降低今日新词上限。',
      'next.reviewOnly': '先清掉到期词',
      'next.reviewThenNew': '先复习到期词，再学新词',
      'next.newWords': '开始学今日新词',
      'next.chat': '做一次 AI 语境练习',
      'next.done': '今日任务完成，有余力再巩固',
      'today.statDue': '待复习',
      'today.statNew': '今日新词',
      'today.statMinutes': '今日学习',
      'today.statAccuracy': '近 7 天正确率',
      'today.statStreak': '连续学习',
      'today.startReview': '开始复习',
      'today.startNew': '学新词',
      'today.startChat': '打开 AI 语境练习',
      'today.chatHint': '会打开一个新对话并尝试填入提示词；若已有草稿则保留你的草稿，此时输入“开始今天的考研英语学习”即可。按发送后开始，约 10 分钟；结果由模型写回插件。',
      'today.skipBasicsDesc': '如果接下来的这些常见基础词你已经认识，可以一键跳过 100 个，让新词从更有用的位置开始。跳过的词可在词库搜索后重新加入。',
      'today.skipBasicsAction': '跳过接下来的 100 个基础词',
      'today.skipBasicsDone': '已跳过这 100 个常用基础词，可在词库中恢复。',
      'today.skipBasicsNone': '没有更多可跳过的未学基础词了。',
      'today.tasks': '今日任务',
      'today.taskReview': '到期复习',
      'today.taskNew': '学习新词',
      'today.taskChat': 'AI 语境练习',
      'today.done': '已完成',
      'today.pending': '待完成',
      'today.noDue': '暂时没有到期词，休息一下或去学新词。',
      'today.noNew': '今天的新词额度已经完成，或暂时没有可学的新词。',
      'today.newNone': '今日新词额度已完成',
      'today.newRemaining': '今日还可学',
      'today.reviewDone': '到期词已清空',
      'today.throttleTitle': '自动减量',
      'today.diagnosticHint': '先做一次 30 词水平诊断，系统会据此估计起点并安排顺序。',
      'today.goDiagnostic': '去诊断',
      'today.aiDone': '今日已记录 AI 练习',
      'today.aiPending': '还没记录 AI 练习',
      'today.skipHint': '新词卡上“早就认识，跳过”不占今日新词额度。',
      'today.forecast': '未来 7 天到期',
      'today.forecastEmpty': '未来一周暂无到期',
      'today.activity': '最近学习记录',
      'today.noActivity': '今天还没有学习记录。先完成一组复习，或开始一次 AI 练习。',
      'chat.landing': '今天练得不错，明天继续保持。',
      'today.chatStartError': '无法自动打开对话，请新建会话并输入“开始今天的考研英语学习”。',
      'chat.prompt': '开始今天的考研英语学习。请先加载 kaoyan-english-coach 技能并调用 english_status 查看我的状态，然后带我练 10 分钟。',
      'study.reviewTitle': '复习到期词',
      'study.newTitle': '学习新词',
      'study.newHint': '第一次见：先看单词想意思，再翻面确认。',
      'study.reviewHint': '先回忆它的中文意思，再翻面确认。',
      'study.reveal': '显示释义',
      'study.showAgain': '收起',
      'study.meaningLabel': '释义',
      'study.alreadyKnown': '早就认识，跳过',
      'study.speak': '朗读',
      'study.exit': '结束本轮',
      'study.again': '忘了',
      'study.hard': '模糊',
      'study.good': '认识',
      'study.easy': '秒会',
      'study.newAgain': '没记住',
      'study.newHard': '有印象',
      'study.newGood': '记住了',
      'study.newEasy': '太简单',
      'study.keyHintReview': '空格显示释义 · 1 忘了 · 2 模糊 · 3 认识 · 4 秒会',
      'study.keyHintNew': '空格显示释义 · 1 没记住 · 2 有印象 · 3 记住了 · 4 太简单 · 0 跳过已认识',
      'study.doneTitle': '这一轮完成',
      'study.doneLine': '完成',
      'study.doneRight': '记得',
      'study.doneSkip': '跳过已认识',
      'study.backToday': '返回今日',
      'study.errorRetry': '这一步没有成功，请再点一次。',
      'study.empty': '这里暂时没有要学习的词。',
      'study.progress': '进度',
      'study.skipNote': '跳过不会计入今日新词额度',
      'study.ratingNote': '如实评分，系统才能安排下一次出现。',
      'vocab.title': '词库',
      'vocab.search': '搜索单词或中文释义',
      'vocab.searchButton': '搜索',
      'vocab.statusAll': '全部状态',
      'vocab.statusUnseen': '未学习',
      'vocab.statusLearning': '学习中',
      'vocab.statusReview': '复习中',
      'vocab.statusKnown': '已认识',
      'vocab.statusDue': '已到期',
      'vocab.statusMastered': '已掌握',
      'vocab.tierAll': '全部层级',
      'vocab.empty': '没有匹配的词。',
      'vocab.prev': '上一页',
      'vocab.next': '下一页',
      'vocab.page': '页',
      'vocab.detail': '词条详情',
      'vocab.selectHint': '选择左侧的单词查看详情。',
      'vocab.meanings': '中文释义',
      'vocab.tags': '考纲标签',
      'vocab.forms': '词形变化',
      'vocab.errors': '错误次数',
      'vocab.lastWrong': '最近答错',
      'vocab.unmarkKnown': '重新加入学习',
      'vocab.markedKnown': '已标记为认识',
      'vocab.notFound': '没有找到这个词。',
      'vocab.nextReview': '下次复习',
      'vocab.introduced': '首次学习',
      'vocab.frequency': '语料词频序号',
      'vocab.mastered': '已掌握',
      'vocab.loading': '正在查词…',
      'vocab.appearance': '读音',
      'vocab.restoreDone': '已恢复为未学习',
      'errors.title': '错题本',
      'errors.subtitle': '答错或选择“忘了”的词会集中在这里，复习时优先安排。',
      'errors.empty': '还没有错题。答错或选择“忘了”的词会出现在这里。',
      'errors.count': '错',
      'errors.times': '次',
      'errors.lastWrong': '最近答错',
      'errors.lastAt': '最近一次',
      'errors.total': '个错词',
      'progress.title': '学习进度',
      'progress.started': '已开始学习',
      'progress.mastered': '已掌握',
      'progress.accuracy': '累计正确率',
      'progress.streak': '连续学习',
      'progress.studyDays': '学习天数',
      'progress.minutes': '累计分钟',
      'progress.newIntroduced': '累计新学',
      'progress.tiers': '分层进度',
      'progress.startedOf': '已学',
      'progress.tierTotal': '总词数',
      'progress.daily': '近 14 天学习时长',
      'progress.forecast': '未来 7 天到期',
      'progress.weekly': '近 7 天',
      'progress.weeklyLine': '新学',
      'progress.weeklyReview': '复习',
      'progress.weeklyAccuracy': '正确率',
      'progress.weak': '高频错词',
      'progress.sessions': '最近 AI 练习',
      'progress.noSessions': '还没有 AI 练习记录。去今日页开始一次语境练习。',
      'progress.diagnostic': '最近水平诊断',
      'progress.noDiagnostic': '还没做过诊断。在“设置”页开始，约 3 分钟。',
      'progress.estimated': '估算词汇量',
      'progress.answered': '抽查',
      'progress.known': '认识',
      'progress.note': '估算仅来自抽样自评，后续以实际复习表现为准。',
      'progress.noData': '暂无数据',
      'progress.chartEmpty': '最近没有学习记录',
      'progress.today': '今天',
      'progress.unitMin': '分',
      'progress.unitDay': '天',
      'progress.tierFoundation': '基础补漏',
      'progress.tierCore': '常用核心',
      'progress.tierExtended': '大纲扩展',
      'settings.title': '设置与数据',
      'settings.examDate': '目标考试日',
      'settings.dailyMinutes': '每日学习时长（分钟）',
      'settings.newLimit': '每日新词上限',
      'settings.save': '保存设置',
      'settings.saving': '保存中…',
      'settings.saved': '设置已保存。',
      'settings.unchanged': '设置没有变化。',
      'settings.note': '考试日期决定倒计时与阶段；新词上限只影响之后的安排。修改后请按你的真实时间执行。',
      'settings.diagnosticTitle': '水平诊断',
      'settings.diagnosticDesc': '从三个层级各抽 10 个词，约 30 个词。根据自己的真实认识情况作答，系统会据此估计起点。',
      'settings.startDiagnostic': '开始水平诊断',
      'settings.diagnosticProgress': '诊断进度',
      'settings.diagnosticReveal': '看释义',
      'settings.diagnosticKnow': '认识',
      'settings.diagnosticNotKnow': '不认识',
      'settings.diagnosticClose': '结束诊断',
      'settings.diagnosticResultTitle': '诊断结果',
      'settings.diagnosticResultVocab': '估算词汇量',
      'settings.diagnosticResultKnown': '自评认识',
      'settings.diagnosticAgain': '重新诊断',
      'settings.diagnosticDone': '完成',
      'settings.diagnosticSaved': '诊断结果已保存。',
      'settings.diagnosticNote': '抽样自评只是粗略估计；被判定为认识的样本词会从新词队列中跳过。',
      'settings.diagnosticNoVocab': '暂无结果',
      'settings.dataTitle': '数据',
      'settings.export': '导出学习数据（JSON）',
      'settings.exporting': '正在导出…',
      'settings.exported': '备份文件已开始下载。',
      'settings.dataNote': '学习记录保存在本机 DSH 的插件存储中。对话时只把当前任务需要的进度和词条交给模型。',
      'settings.sourceNote': '词库来源：ECDICT（MIT），已筛选考研及基础高频词并分层。插件不绑定模型。',
      'settings.diagnosticHistory': '已有诊断记录',
      'settings.lastDiagnostic': '上次诊断',
      'unit.min': '分钟',
      'unit.hour': '小时',
      'unit.day': '天',
      'due.now': '现在',
      'due.soon': '稍后',
      'status.unseen': '未学习',
      'status.learning': '学习中',
      'status.review': '复习中',
      'status.known': '已认识',
      'due.label': '已到期',
      'mastered.label': '已掌握',
      'tier.foundation': '基础补漏',
      'tier.core': '常用核心',
      'tier.extended': '大纲扩展',
      'activity.vocabulary': '词汇',
      'activity.review': '复习',
      'activity.reading': '阅读',
      'activity.listening': '听力',
      'activity.speaking': '口语',
      'activity.writing': '写作',
      'activity.mixed': '综合',
    }

    const en = {
      'panel.title': 'Kaoyan English',
      'page.title': 'Kaoyan English II · Vocabulary Coach',
      'page.subtitle': 'Tiered word library · spaced repetition · visible progress',
      'common.loading': 'Loading your learning state…',
      'common.loadError': 'Could not load learning state',
      'common.retry': 'Retry',
      'common.refresh': 'Refresh',
      'common.back': 'Back',
      'common.save': 'Save settings',
      'common.saving': 'Saving…',
      'common.close': 'Close',
      'common.error': 'Action failed',
      'common.minutes': 'min',
      'common.days': 'days',
      'common.words': 'words',
      'tab.today': 'Today',
      'tab.vocab': 'Library',
      'tab.errors': 'Mistakes',
      'tab.progress': 'Progress',
      'tab.settings': 'Settings',
      'phase.foundation.name': 'Foundation',
      'phase.foundation.goal': 'Fill the highest-frequency gaps first and build a steady study routine at your own pace.',
      'phase.core.name': 'Core vocabulary',
      'phase.core.goal': 'Expand common core words and meet them in short sentences and passages.',
      'phase.reading.name': 'Reading practice',
      'phase.reading.goal': 'Turn vocabulary into reading skill with exam sentences, translation and writing words.',
      'phase.sprint.name': 'Sprint',
      'phase.sprint.goal': 'Stop opening many new words; focus on high-frequency and missed words.',
      'phase.final.name': 'Final review',
      'phase.final.goal': 'Only review high-frequency and missed words to keep the recall warm.',
      'today.countdownSuffix': 'days · exam on',
      'today.currentPhase': 'Current phase',
      'today.nextAction': 'Next step',
      'today.newStart': 'New-word start',
      'today.throttleGeneric': 'The plugin reduced today’s new-word limit based on due backlog or recent accuracy.',
      'next.reviewOnly': 'Clear the due words first',
      'next.reviewThenNew': 'Review due words, then learn new ones',
      'next.newWords': 'Start today’s new words',
      'next.chat': 'Do one AI context practice',
      'next.done': 'Today’s tasks are done; consolidate if you have time',
      'today.statDue': 'Due now',
      'today.statNew': 'New words today',
      'today.statMinutes': 'Studied today',
      'today.statAccuracy': '7-day accuracy',
      'today.statStreak': 'Streak',
      'today.startReview': 'Start review',
      'today.startNew': 'Learn new words',
      'today.startChat': 'Open AI context practice',
      'today.chatHint': 'Opens a new chat and tries to prefill the prompt; if a draft already exists it is kept — then type “开始今天的考研英语学习” and press Send. About 10 minutes; the model writes results back.',
      'today.skipBasicsDesc': 'If you already know the next group of common foundation words, skip 100 in one click so new words start at a more useful place. Skipped words can be restored from the library.',
      'today.skipBasicsAction': 'Skip the next 100 basic words',
      'today.skipBasicsDone': 'Skipped the next 100 common foundation words. You can restore them in the library.',
      'today.skipBasicsNone': 'No more unlearned basic words can be skipped.',
      'today.tasks': 'Today’s tasks',
      'today.taskReview': 'Due review',
      'today.taskNew': 'New words',
      'today.taskChat': 'AI context practice',
      'today.done': 'Done',
      'today.pending': 'To do',
      'today.noDue': 'No words are due right now. Take a break or learn some new words.',
      'today.noNew': 'Your new-word budget is finished for today, or no new words are available.',
      'today.newNone': 'New-word budget for today is complete',
      'today.newRemaining': 'Available today',
      'today.reviewDone': 'No words due',
      'today.throttleTitle': 'Automatically reduced',
      'today.diagnosticHint': 'Take a 30-word placement check so the plugin can estimate your starting point.',
      'today.goDiagnostic': 'Take the check',
      'today.aiDone': 'AI practice recorded today',
      'today.aiPending': 'No AI practice recorded yet',
      'today.skipHint': 'Skipping words you already know does not use today’s new-word budget.',
      'today.forecast': 'Due in the next 7 days',
      'today.forecastEmpty': 'Nothing due in the next week',
      'today.activity': 'Recent activity',
      'today.noActivity': 'Nothing recorded today. Start a review set or an AI practice session.',
      'chat.landing': 'Good work today. Keep it going tomorrow.',
      'today.chatStartError': 'Could not open a conversation. Create one and type “Start today’s Kaoyan English study”.',
      'chat.prompt': '开始今天的考研英语学习。请先加载 kaoyan-english-coach 技能并调用 english_status 查看我的状态，然后带我练 10 分钟。',
      'study.reviewTitle': 'Review due words',
      'study.newTitle': 'Learn new words',
      'study.newHint': 'First time seeing it: think of the meaning, then reveal it.',
      'study.reviewHint': 'Recall the Chinese meaning before revealing.',
      'study.reveal': 'Show meaning',
      'study.showAgain': 'Hide meaning',
      'study.meaningLabel': 'Meaning',
      'study.alreadyKnown': 'I already know this — skip',
      'study.speak': 'Listen',
      'study.exit': 'End session',
      'study.again': 'Forgot',
      'study.hard': 'Unsure',
      'study.good': 'Knew it',
      'study.easy': 'Instant',
      'study.newAgain': 'Not yet',
      'study.newHard': 'A hint',
      'study.newGood': 'Got it',
      'study.newEasy': 'Easy',
      'study.keyHintReview': 'Space reveal · 1 forgot · 2 unsure · 3 knew it · 4 instant',
      'study.keyHintNew': 'Space reveal · 1 not yet · 2 a hint · 3 got it · 4 easy · 0 skip known',
      'study.doneTitle': 'Session complete',
      'study.doneLine': 'Done',
      'study.doneRight': 'Remembered',
      'study.doneSkip': 'Skipped as known',
      'study.backToday': 'Back to Today',
      'study.errorRetry': 'That step failed. Please try again.',
      'study.empty': 'Nothing to study here right now.',
      'study.progress': 'Progress',
      'study.skipNote': 'Skipping does not use today’s new-word budget',
      'study.ratingNote': 'Rate honestly so the scheduler can pick the next interval.',
      'vocab.title': 'Vocabulary library',
      'vocab.search': 'Search an English word or meaning',
      'vocab.searchButton': 'Search',
      'vocab.statusAll': 'All statuses',
      'vocab.statusUnseen': 'Not started',
      'vocab.statusLearning': 'Learning',
      'vocab.statusReview': 'Reviewing',
      'vocab.statusKnown': 'Already known',
      'vocab.statusDue': 'Due',
      'vocab.statusMastered': 'Mastered',
      'vocab.tierAll': 'All tiers',
      'vocab.empty': 'No matching words.',
      'vocab.prev': 'Previous',
      'vocab.next': 'Next',
      'vocab.page': 'Page',
      'vocab.detail': 'Word details',
      'vocab.selectHint': 'Choose a word on the left to see details.',
      'vocab.meanings': 'Meanings',
      'vocab.tags': 'Exam tags',
      'vocab.forms': 'Word forms',
      'vocab.errors': 'Mistakes',
      'vocab.lastWrong': 'Last wrong answer',
      'vocab.unmarkKnown': 'Return to learning',
      'vocab.markedKnown': 'Marked as known',
      'vocab.notFound': 'Word not found.',
      'vocab.nextReview': 'Next review',
      'vocab.introduced': 'First learned',
      'vocab.frequency': 'Corpus frequency rank',
      'vocab.mastered': 'Mastered',
      'vocab.loading': 'Looking up…',
      'vocab.appearance': 'Pronunciation',
      'vocab.restoreDone': 'Returned to the unlearned queue',
      'errors.title': 'Mistake notebook',
      'errors.subtitle': 'Words you rate “Forgot” collect here and return to review sooner.',
      'errors.empty': 'No mistakes yet. Words answered wrong or marked “Forgot” will show up here.',
      'errors.count': 'wrong',
      'errors.times': '',
      'errors.lastWrong': 'Last wrong answer',
      'errors.lastAt': 'Last time',
      'errors.total': 'mistake words',
      'progress.title': 'Progress',
      'progress.started': 'Started',
      'progress.mastered': 'Mastered',
      'progress.accuracy': 'Overall accuracy',
      'progress.streak': 'Current streak',
      'progress.studyDays': 'Study days',
      'progress.minutes': 'Total minutes',
      'progress.newIntroduced': 'New words learned',
      'progress.tiers': 'Tier progress',
      'progress.startedOf': 'Started',
      'progress.tierTotal': 'Total',
      'progress.daily': 'Study minutes · last 14 days',
      'progress.forecast': 'Due · next 7 days',
      'progress.weekly': 'Last 7 days',
      'progress.weeklyLine': 'New',
      'progress.weeklyReview': 'Reviews',
      'progress.weeklyAccuracy': 'Accuracy',
      'progress.weak': 'Frequent mistakes',
      'progress.sessions': 'Recent AI practice',
      'progress.noSessions': 'No AI practice recorded yet. Start one from Today.',
      'progress.diagnostic': 'Latest placement check',
      'progress.noDiagnostic': 'No placement check yet. Run one in Settings (about 3 minutes).',
      'progress.estimated': 'Estimated vocabulary',
      'progress.answered': 'Sampled',
      'progress.known': 'Known',
      'progress.note': 'The estimate is a rough self-check; real reviews decide later scheduling.',
      'progress.noData': 'No data yet',
      'progress.chartEmpty': 'No study records recently',
      'progress.today': 'Today',
      'progress.unitMin': 'min',
      'progress.unitDay': 'd',
      'progress.tierFoundation': 'Foundation',
      'progress.tierCore': 'Core',
      'progress.tierExtended': 'Extended',
      'settings.title': 'Settings & data',
      'settings.examDate': 'Target exam date',
      'settings.dailyMinutes': 'Daily study minutes',
      'settings.newLimit': 'Daily new-word limit',
      'settings.save': 'Save settings',
      'settings.saving': 'Saving…',
      'settings.saved': 'Settings saved.',
      'settings.unchanged': 'Nothing changed.',
      'settings.note': 'The exam date drives the countdown and phase; the new-word limit applies from the next study step.',
      'settings.diagnosticTitle': 'Placement check',
      'settings.diagnosticDesc': 'Ten words from each tier, about 30 total. Answer honestly to estimate your starting point.',
      'settings.startDiagnostic': 'Start placement check',
      'settings.diagnosticProgress': 'Check progress',
      'settings.diagnosticReveal': 'Show meaning',
      'settings.diagnosticKnow': 'I know it',
      'settings.diagnosticNotKnow': 'I don’t know it',
      'settings.diagnosticClose': 'End check',
      'settings.diagnosticResultTitle': 'Check result',
      'settings.diagnosticResultVocab': 'Estimated vocabulary',
      'settings.diagnosticResultKnown': 'Self-reported known',
      'settings.diagnosticAgain': 'Check again',
      'settings.diagnosticDone': 'Done',
      'settings.diagnosticSaved': 'Placement result saved.',
      'settings.diagnosticNote': 'A sampled self-check is only a rough estimate; sampled words you mark as known leave the new queue.',
      'settings.diagnosticNoVocab': 'No result',
      'settings.dataTitle': 'Data',
      'settings.export': 'Export study data (JSON)',
      'settings.exporting': 'Exporting…',
      'settings.exported': 'Backup download started.',
      'settings.dataNote': 'Learning data stays in this DSH profile’s plugin storage. Only the state needed for a task is sent to the model.',
      'settings.sourceNote': 'Vocabulary source: ECDICT (MIT), filtered for Kaoyan and high-frequency foundation words. The plugin is model-agnostic.',
      'settings.diagnosticHistory': 'Existing diagnosis',
      'settings.lastDiagnostic': 'Last check',
      'unit.min': 'min',
      'unit.hour': 'h',
      'unit.day': 'd',
      'due.now': 'now',
      'due.soon': 'soon',
      'status.unseen': 'Not started',
      'status.learning': 'Learning',
      'status.review': 'Reviewing',
      'status.known': 'Known',
      'due.label': 'Due',
      'mastered.label': 'Mastered',
      'tier.foundation': 'Foundation',
      'tier.core': 'Core',
      'tier.extended': 'Extended',
      'activity.vocabulary': 'Vocabulary',
      'activity.review': 'Review',
      'activity.reading': 'Reading',
      'activity.listening': 'Listening',
      'activity.speaking': 'Speaking',
      'activity.writing': 'Writing',
      'activity.mixed': 'Mixed',
    }

    const CSS = `
.ky-root{display:flex;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit}
.ky-root *,.ky-root *::before,.ky-root *::after{box-sizing:border-box}
.ky-scroll{flex:1;min-width:0;min-height:0;overflow-y:auto;scrollbar-gutter:stable}
.ky-page{max-width:1080px;margin:0 auto;padding:28px 28px 72px}
.ky-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:18px}
.ky-title{margin:0;font-size:24px;line-height:32px;font-weight:600;letter-spacing:-.01em}
.ky-subtitle{margin:4px 0 0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.ky-header-actions{display:flex;align-items:center;gap:8px;flex:none}
.ky-btn{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);height:36px;padding:0 14px;border-radius:var(--dsw-radius-md,8px);cursor:pointer;font:inherit;font-size:13px;line-height:20px;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}
.ky-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-2))}
.ky-btn:disabled{opacity:.45;cursor:not-allowed}
.ky-btn-primary{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);border-color:transparent;font-weight:600}
.ky-btn-primary:hover:not(:disabled){opacity:.88;background:var(--dsw-alias-label-primary)}
.ky-btn-ghost{border-color:transparent}
.ky-btn-small{height:30px;padding:0 10px;font-size:12px}
.ky-link{border:0;background:transparent;color:var(--dsw-alias-brand-primary);cursor:pointer;padding:0;font:inherit;font-size:13px;text-decoration:underline;text-underline-offset:2px}
.ky-link:hover{text-decoration-thickness:2px}
.ky-tabs{display:flex;gap:4px;border-bottom:1px solid var(--dsw-alias-border-l1);margin-bottom:22px;overflow-x:auto}
.ky-tab{border:0;background:transparent;color:var(--dsw-alias-label-secondary);padding:10px 14px;cursor:pointer;font:inherit;font-size:14px;border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap}
.ky-tab:hover{color:var(--dsw-alias-label-primary)}
.ky-tab[aria-selected=true]{color:var(--dsw-alias-label-primary);border-bottom-color:var(--dsw-alias-brand-primary);font-weight:600}
.ky-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,12px);padding:18px 20px}
.ky-card + .ky-card{margin-top:14px}
.ky-card-title{margin:0 0 10px;font-size:15px;line-height:22px;font-weight:600}
.ky-muted{color:var(--dsw-alias-label-secondary)}
.ky-small{font-size:12px;line-height:18px}
.ky-hero{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:16px;padding:22px 24px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:20px;align-items:center;margin-bottom:16px}
.ky-hero-eyebrow{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);margin:0 0 8px}
.ky-phase-name{margin:0;font-size:20px;line-height:28px;font-weight:600}
.ky-phase-goal{margin:6px 0 0;font-size:13px;line-height:21px;color:var(--dsw-alias-label-secondary);max-width:62ch}
.ky-countdown{text-align:right}
.ky-countdown-num{font-size:34px;line-height:38px;font-weight:650;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.ky-countdown-label{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.ky-next{margin-top:14px;border-left:3px solid var(--dsw-alias-brand-primary);padding:2px 0 2px 12px;font-size:13px;line-height:21px}
.ky-next strong{display:block;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);font-weight:500;letter-spacing:.02em;margin-bottom:2px}
.ky-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px}
.ky-stat{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,12px);padding:14px 16px;min-width:0}
.ky-stat-label{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.ky-stat-value{font-size:24px;line-height:32px;font-weight:600;font-variant-numeric:tabular-nums;margin-top:2px}
.ky-stat-sub{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.ky-actions{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
.ky-actions .ky-btn{height:40px;padding:0 18px;font-size:14px}
.ky-badge{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;padding:1px 8px;font-size:11px;line-height:18px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.ky-badge-brand{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.ky-badge-ok{border-color:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary)}
.ky-badge-warn{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}
.ky-badge-err{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.ky-task-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.ky-task{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--dsw-alias-border-l1);font-size:13px;line-height:20px}
.ky-task:last-child{border-bottom:0}
.ky-task-main{flex:1;min-width:0}
.ky-task-mark{width:18px;height:18px;border-radius:50%;border:1.5px solid var(--dsw-alias-border-l2);display:inline-flex;align-items:center;justify-content:center;font-size:11px;flex:none}
.ky-task-mark.done{background:var(--dsw-alias-state-success-primary);border-color:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-bg-base)}
.ky-task-sub{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary)}
.ky-notice{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);border-radius:var(--dsw-radius-md,8px);padding:10px 12px;font-size:12px;line-height:19px;color:var(--dsw-alias-label-secondary)}
.ky-notice + .ky-notice{margin-top:8px}
.ky-notice-warn{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}
.ky-progress{height:7px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;border:1px solid var(--dsw-alias-border-l1)}
.ky-progress > i{display:block;height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary);min-width:0}
.ky-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.ky-chips{display:flex;flex-wrap:wrap;gap:6px}
.ky-input,.ky-select{height:36px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:0 10px;font:inherit;font-size:13px;min-width:0}
.ky-input{flex:1}
.ky-input::placeholder{color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}
.ky-toolbar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;align-items:center}
.ky-toolbar .ky-input{min-width:180px}
.ky-two-col{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(280px,.75fr);gap:14px;align-items:start}
.ky-word-list{display:flex;flex-direction:column;max-height:600px;overflow-y:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-alias-bg-layer-1)}
.ky-word-row{display:grid;grid-template-columns:minmax(96px,140px) minmax(0,1fr) auto;gap:10px;align-items:center;text-align:left;border:0;border-bottom:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-primary);padding:10px 12px;cursor:pointer;font:inherit;font-size:13px;line-height:19px}
.ky-word-row:last-child{border-bottom:0}
.ky-word-row:hover{background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-2))}
.ky-word-row[aria-current=true]{background:var(--dsw-alias-bg-layer-2)}
.ky-word-name{font-weight:600;overflow-wrap:anywhere}
.ky-word-meaning{color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ky-word-side{display:flex;flex-direction:column;align-items:flex-end;gap:3px}
.ky-detail{position:sticky;top:12px;max-height:640px;overflow-y:auto}
.ky-detail-word{font-family:Georgia,"Times New Roman",serif;font-size:28px;line-height:36px;font-weight:600;overflow-wrap:anywhere}
.ky-detail-phonetic{font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.ky-meaning-list{margin:6px 0 0;padding-left:18px;font-size:13px;line-height:21px}
.ky-meaning-list li{margin:2px 0}
.ky-dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;margin:12px 0 0;font-size:12px;line-height:19px}
.ky-dl dt{color:var(--dsw-alias-label-secondary)}
.ky-dl dd{margin:0;overflow-wrap:anywhere}
.ky-pager{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.ky-error-list{display:flex;flex-direction:column;gap:8px}
.ky-error-row{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-layer-1)}
.ky-error-word{font-weight:600;font-size:14px}
.ky-error-meaning{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.ky-error-meta{text-align:right;font-size:11px;line-height:17px;color:var(--dsw-alias-label-secondary);flex:none;max-width:42%}
.ky-bars{display:flex;align-items:flex-end;gap:6px;height:128px;padding-top:8px}
.ky-bar-col{flex:1;min-width:12px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px}
.ky-bar-fill{width:100%;max-width:32px;background:var(--dsw-alias-brand-primary);border-radius:3px 3px 0 0;min-height:2px;opacity:.82}
.ky-bar-label{font-size:10px;line-height:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.ky-bar-value{font-size:10px;line-height:12px;color:var(--dsw-alias-label-secondary)}
.ky-tier-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.ky-tier{padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md,8px)}
.ky-tier-top{display:flex;justify-content:space-between;gap:8px;font-size:13px;margin-bottom:8px}
.ky-session-item{padding:10px 0;border-bottom:1px solid var(--dsw-alias-border-l1);font-size:12px;line-height:19px}
.ky-session-item:last-child{border-bottom:0}
.ky-session-head{display:flex;justify-content:space-between;gap:12px;color:var(--dsw-alias-label-secondary);margin-bottom:3px}
.ky-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:14px}
.ky-field{display:flex;flex-direction:column;gap:5px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.ky-field input,.ky-field select{height:36px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:0 10px;font:inherit;font-size:13px}
.ky-study{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:16px;padding:18px 20px 22px}
.ky-study-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}
.ky-study-title{margin:0;font-size:16px;line-height:24px;font-weight:600}
.ky-study-progress{height:5px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;margin:10px 0 18px}
.ky-study-progress > i{display:block;height:100%;background:var(--dsw-alias-brand-primary);border-radius:999px}
.ky-study-card{min-height:310px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:26px 16px;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-base)}
.ky-study-word{font-family:Georgia,"Times New Roman",serif;font-size:clamp(34px,6vw,54px);line-height:1.15;font-weight:600;overflow-wrap:anywhere;letter-spacing:-.01em}
.ky-study-phonetic{font-size:14px;line-height:22px;color:var(--dsw-alias-label-secondary);margin-top:6px}
.ky-study-hint{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);margin:10px 0 0}
.ky-study-meanings{margin:14px 0 0;padding:0;list-style:none;font-size:15px;line-height:24px;text-align:left;max-width:620px;width:100%}
.ky-study-meanings li{padding:7px 12px;border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-layer-1);margin-top:6px}
.ky-study-meanings li:first-child{margin-top:0}
.ky-study-controls{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:16px}
.ky-grade-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;width:100%;max-width:680px;margin:18px auto 0}
.ky-grade{height:48px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;font:inherit;font-size:13px;font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
.ky-grade:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-2))}
.ky-grade:disabled{opacity:.45;cursor:not-allowed}
.ky-grade span{font-size:10px;line-height:12px;font-weight:400;color:var(--dsw-alias-label-secondary)}
.ky-grade[data-rating=again]{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.ky-grade[data-rating=hard]{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}
.ky-grade[data-rating=good]{border-color:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary)}
.ky-grade[data-rating=easy]{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.ky-study-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:14px}
.ky-study-foot .ky-muted{font-size:11px;line-height:17px}
.ky-done{text-align:center;padding:44px 12px}
.ky-done h2{margin:0 0 8px;font-size:22px;line-height:30px}
.ky-done-stats{display:flex;justify-content:center;gap:28px;margin:20px 0 26px}
.ky-done-stat b{display:block;font-size:28px;line-height:34px;font-weight:600;font-variant-numeric:tabular-nums}
.ky-done-stat span{font-size:12px;color:var(--dsw-alias-label-secondary)}
.ky-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:1200;padding:10px 16px;border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;max-width:min(620px,calc(100vw - 32px));text-align:center;pointer-events:none}
.ky-error-text{color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px}
.ky-root button:focus-visible,.ky-root input:focus-visible,.ky-root select:focus-visible,.ky-root a:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.ky-hidden{display:none!important}
.ky-diag-word{font-family:Georgia,"Times New Roman",serif;font-size:34px;line-height:44px;font-weight:600;overflow-wrap:anywhere}
.ky-diag-box{text-align:center;padding:20px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-alias-bg-layer-1);margin-top:12px}
.ky-diag-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:14px}
@media (max-width:760px){
  .ky-page{padding:20px 16px 56px}
  .ky-header{flex-direction:column}
  .ky-hero{grid-template-columns:1fr;padding:18px}
  .ky-countdown{text-align:left}
  .ky-two-col{grid-template-columns:1fr}
  .ky-detail{position:static;max-height:none}
  .ky-word-list{max-height:480px}
  .ky-grade-row{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ky-stat-value{font-size:22px}
  .ky-error-meta{max-width:45%}
}
`

    function rpc(action, payload) {
      return fetch(RPC_PATH, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, payload: payload || {} }),
      }).then(async (response) => {
        let data = null
        try { data = await response.json() } catch (_) { data = null }
        if (!response.ok || (data && data.error)) {
          const error = new Error((data && data.error && data.error.message) || ('HTTP ' + response.status))
          error.code = data && data.error ? data.error.code : 'http_error'
          throw error
        }
        return data
      })
    }

    function makeT(raw) {
      return (key) => {
        try {
          const value = raw ? raw(key) : undefined
          if (typeof value === 'string' && value !== '' && value !== key) return value
        } catch (_) { /* fall through to the bundled Chinese text */ }
        return zh[key] || key
      }
    }

    const pct = (value) => (value === null || value === undefined) ? '—' : Math.round(value) + '%'
    const minutes = (value) => {
      if (value === null || value === undefined) return '0'
      const n = Number(value)
      if (!Number.isFinite(n)) return '0'
      return n > 0 && n < 1 ? '<1' : String(Math.round(n))
    }
    const dateShort = (value) => typeof value === 'string' && value.length >= 10 ? value.slice(5, 10) : String(value || '')
    const pad2 = (n) => String(n).padStart(2, '0')
    const formatDateTime = (iso, fallback) => {
      if (!iso) return fallback || '—'
      const ms = Date.parse(iso)
      if (!Number.isFinite(ms)) return String(iso)
      try {
        const d = new Date(ms)
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes())
      } catch (_) { return String(iso) }
    }
    const dueText = (iso, t) => {
      if (!iso) return t('due.now')
      const diff = Date.parse(iso) - Date.now()
      if (!Number.isFinite(diff)) return '—'
      if (diff <= 0) return t('due.now')
      const m = Math.round(diff / 60000)
      if (m < 60) return m + t('unit.min')
      const hours = Math.round(m / 60)
      if (hours < 48) return hours + t('unit.hour')
      return Math.round(hours / 24) + t('unit.day')
    }
    const statusKey = (status) => {
      if (status === 'mastered') return 'mastered.label'
      if (status === 'due') return 'due.label'
      return 'status.' + (status || 'unseen')
    }
    const statusBadgeClass = (status) => status === 'known' || status === 'mastered' ? 'ky-badge ky-badge-ok' : status === 'due' ? 'ky-badge ky-badge-warn' : 'ky-badge'

    function SidebarIcon({ size }) {
      const edge = size || 18
      return h('svg', {
        width: edge, height: edge, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M3.5 5.5c2.8 0 5.6.8 8.5 2.6 2.9-1.8 5.7-2.6 8.5-2.6v12c-2.8 0-5.6.8-8.5 2.6-2.9-1.8-5.7-2.6-8.5-2.6z' }),
        h('path', { d: 'M12 8.1v12' }),
        h('path', { d: 'M6.5 9.4c1.3.1 2.5.4 3.7 1M6.5 12.4c1.3.1 2.5.4 3.7 1M14.1 10.4c1.2-.5 2.4-.8 3.7-1' }),
      )
    }

    function ProgressBar({ value, max }) {
      const safeMax = Math.max(1, Number(max) || 1)
      const ratio = Math.max(0, Math.min(1, (Number(value) || 0) / safeMax))
      return h('div', { className: 'ky-progress' }, h('i', { style: { width: (ratio * 100).toFixed(1) + '%' } }))
    }

    function StatCard({ label, value, sub }) {
      return h('div', { className: 'ky-stat' },
        h('div', { className: 'ky-stat-label' }, label),
        h('div', { className: 'ky-stat-value' }, value),
        sub ? h('div', { className: 'ky-stat-sub' }, sub) : null,
      )
    }

    function Bars({ data, valueKey, labelKey, t }) {
      const values = data.map((d) => Number(d[valueKey]) || 0)
      const max = Math.max(1, ...values)
      return h('div', { className: 'ky-bars', role: 'img', 'aria-label': t('progress.daily') },
        data.map((d, i) => {
          const value = Number(d[valueKey]) || 0
          const height = Math.max(2, Math.round(value / max * 100))
          const isLast = i === data.length - 1
          return h('div', { key: d.date + i, className: 'ky-bar-col', title: d.date + ' · ' + value + ' ' + t('progress.unitMin') },
            h('span', { className: 'ky-bar-value' }, value > 0 ? String(Math.round(value)) : ''),
            h('i', { className: 'ky-bar-fill', style: { height: height + '%' }, 'aria-hidden': true }),
            h('span', { className: 'ky-bar-label' }, isLast ? t('progress.today') : dateShort(d[labelKey] || d.date)),
          )
        }),
      )
    }

    function StudySession({ study, t, onExit }) {
      const items = study.items || []
      const [index, setIndex] = useState(0)
      const [revealed, setRevealed] = useState(false)
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const [finished, setFinished] = useState(items.length === 0)
      const [stats, setStats] = useState({ done: 0, right: 0, skipped: 0 })
      const shownAt = useRef(Date.now())
      const startedAt = useRef(Date.now())
      const flushPromise = useRef(null)
      const card = items[index]
      const isNew = study.type === 'new'

      const flushTime = useCallback(() => {
        if (flushPromise.current) return flushPromise.current
        const ms = Math.min(4 * 60 * 60 * 1000, Math.max(0, Date.now() - startedAt.current))
        flushPromise.current = ms < 1000 ? Promise.resolve() : rpc('studyTime', { ms }).catch(() => {})
        return flushPromise.current
      }, [])

      const exitWithFlush = useCallback(() => {
        flushTime().finally(() => onExit())
      }, [flushTime, onExit])

      useEffect(() => {
        if (finished) flushTime()
      }, [finished, flushTime])

      useEffect(() => () => flushTime(), [flushTime])

      const advance = useCallback(() => {
        if (index + 1 >= items.length) {
          setFinished(true)
        } else {
          setIndex(index + 1)
          setRevealed(false)
          shownAt.current = Date.now()
        }
      }, [index, items.length])

      const grade = useCallback(async (rating) => {
        if (!card || busy) return
        setBusy(true)
        setError('')
        try {
          const elapsedMs = Math.min(60000, Math.max(0, Date.now() - shownAt.current))
          await rpc('grade', { word: card.word, rating, elapsedMs })
          setStats((prev) => ({ ...prev, done: prev.done + 1, right: prev.right + (rating === 'again' ? 0 : 1) }))
          advance()
        } catch (e) {
          setError(e.message || t('study.errorRetry'))
        } finally {
          setBusy(false)
        }
      }, [card, busy, advance, t])

      const skipKnown = useCallback(async () => {
        if (!card || busy) return
        setBusy(true)
        setError('')
        try {
          await rpc('markKnown', { word: card.word })
          setStats((prev) => ({ ...prev, skipped: prev.skipped + 1 }))
          advance()
        } catch (e) {
          setError(e.message || t('study.errorRetry'))
        } finally {
          setBusy(false)
        }
      }, [card, busy, advance, t])

      useEffect(() => {
        const onKey = (event) => {
          if (finished || busy || !card) return
          const target = event.target
          if (target && (['BUTTON', 'A', 'INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) return
          if (event.key === ' ' && !revealed) {
            event.preventDefault()
            setRevealed(true)
            return
          }
          if (isNew && event.key === '0' && !busy) {
            event.preventDefault()
            skipKnown()
            return
          }
          if (revealed && ['1', '2', '3', '4'].includes(event.key)) {
            event.preventDefault()
            const rating = event.key === '1' ? 'again' : event.key === '2' ? 'hard' : event.key === '3' ? 'good' : 'easy'
            grade(rating)
          }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [finished, busy, card, revealed, grade, isNew, skipKnown])

      const speak = () => {
        if (!card) return
        try {
          if (typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
            window.speechSynthesis.cancel()
            const utterance = new SpeechSynthesisUtterance(card.word)
            utterance.lang = 'en-US'
            utterance.rate = 0.9
            window.speechSynthesis.speak(utterance)
          }
        } catch (_) { /* optional browser feature */ }
      }

      if (finished) {
        const total = items.length
        return h('div', { className: 'ky-study' },
          h('div', { className: 'ky-study-top' },
            h('h2', { className: 'ky-study-title' }, t(isNew ? 'study.newTitle' : 'study.reviewTitle')),
            h('button', { type: 'button', className: 'ky-btn ky-btn-small ky-btn-ghost', onClick: exitWithFlush }, t('common.back')),
          ),
          h('div', { className: 'ky-done' },
            h('h2', null, t('study.doneTitle')),
            h('div', { className: 'ky-done-stats' },
              h('div', { className: 'ky-done-stat' }, h('b', null, String(stats.done)), h('span', null, t('study.doneLine'))),
              h('div', { className: 'ky-done-stat' }, h('b', null, String(stats.right)), h('span', null, t('study.doneRight'))),
              h('div', { className: 'ky-done-stat' }, h('b', null, String(stats.skipped)), h('span', null, t('study.doneSkip'))),
            ),
            total === 0 ? h('p', { className: 'ky-muted' }, t('study.empty')) : null,
            h('button', { type: 'button', className: 'ky-btn ky-btn-primary', onClick: exitWithFlush }, t('study.backToday')),
          ),
        )
      }
      if (!card) return h('div', { className: 'ky-study' }, h('p', null, t('study.empty')))

      return h('div', { className: 'ky-study' },
        h('div', { className: 'ky-study-top' },
          h('h2', { className: 'ky-study-title' }, t(isNew ? 'study.newTitle' : 'study.reviewTitle')),
          h('button', { type: 'button', className: 'ky-btn ky-btn-small ky-btn-ghost', onClick: exitWithFlush, disabled: busy }, t('study.exit')),
        ),
        h('div', { className: 'ky-study-progress', 'aria-label': t('study.progress') },
          h('i', { style: { width: Math.round(index / Math.max(1, items.length) * 100) + '%' } }),
        ),
        h('div', { className: 'ky-row', style: { marginBottom: '8px' } },
          h('span', { className: 'ky-badge ky-badge-brand' }, t('tier.' + card.tier)),
          h('span', { className: 'ky-small ky-muted' }, (index + 1) + ' / ' + items.length),
        ),
        h('div', { className: 'ky-study-card' },
          h('div', { className: 'ky-study-word' }, card.word),
          h('div', { className: 'ky-study-phonetic' }, card.phonetic || ''),
          h('p', { className: 'ky-study-hint' }, t(isNew ? 'study.newHint' : 'study.reviewHint')),
          revealed ? h('ul', { className: 'ky-study-meanings', 'aria-label': t('study.meaningLabel') },
            (card.meanings || []).map((meaning, i) => h('li', { key: i }, meaning)),
          ) : null,
        ),
        h('div', { className: 'ky-study-controls' },
          h('button', { type: 'button', className: 'ky-btn', onClick: () => setRevealed(!revealed), disabled: busy }, revealed ? t('study.showAgain') : t('study.reveal')),
          h('button', { type: 'button', className: 'ky-btn ky-btn-ghost ky-btn-small', onClick: speak }, t('study.speak')),
          isNew ? h('button', { type: 'button', className: 'ky-link', onClick: skipKnown, disabled: busy }, t('study.alreadyKnown')) : null,
        ),
        revealed ? h('div', { className: 'ky-grade-row' },
          [
            ['again', '1', isNew ? 'study.newAgain' : 'study.again'],
            ['hard', '2', isNew ? 'study.newHard' : 'study.hard'],
            ['good', '3', isNew ? 'study.newGood' : 'study.good'],
            ['easy', '4', isNew ? 'study.newEasy' : 'study.easy'],
          ].map(([rating, num, key]) => h('button', {
            key: rating, type: 'button', className: 'ky-grade', 'data-rating': rating,
            disabled: busy, onClick: () => grade(rating),
          }, h('span', null, num), t(key))),
        ) : null,
        error ? h('div', { className: 'ky-error-text', role: 'alert', style: { textAlign: 'center', marginTop: '12px' } }, error) : null,
        h('div', { className: 'ky-study-foot' },
          h('span', { className: 'ky-muted' }, revealed ? t(isNew ? 'study.keyHintNew' : 'study.keyHintReview') : t('study.ratingNote')),
          isNew ? h('span', { className: 'ky-muted' }, t('study.skipNote')) : null,
        ),
      )
    }

    function TodayTab(props) {
      const { boot, t, openChat, onReload, onStudy, showToast, busyAction } = props
      const [skipping, setSkipping] = useState(false)
      const s = boot.status
      const today = s.today
      const allowance = today.newAllowance
      const due = s.vocabulary.due
      const forecast = s.forecast || []
      const nextKey = allowance.remaining === 0 && due > 0 ? 'next.reviewOnly' : due > 0 ? 'next.reviewThenNew' : allowance.remaining > 0 ? 'next.newWords' : today.sessions === 0 ? 'next.chat' : 'next.done'
      const newStartTier = s.newWordOrder && s.newWordOrder[0] ? s.newWordOrder[0].tier : s.phase.focusTier
      const skipBasics = async () => {
        if (skipping) return
        setSkipping(true)
        try {
          const result = await rpc('skipBasics', { count: 100 })
          showToast(result.marked === 0 ? t('today.skipBasicsNone') : t('today.skipBasicsDone'))
          await onReload(true)
        } catch (e) {
          showToast(e.message || t('common.error'))
        } finally {
          setSkipping(false)
        }
      }
      const launchChat = () => {
        try {
          if (typeof openChat === 'function') openChat(t('chat.prompt'))
          else throw new Error('no workspace service')
        } catch (_) {
          showToast(t('today.chatStartError'))
        }
      }
      return h('div', null,
        h('section', { className: 'ky-hero' },
          h('div', null,
            h('p', { className: 'ky-hero-eyebrow' }, t('today.currentPhase')),
            h('h2', { className: 'ky-phase-name' }, t('phase.' + s.phase.id + '.name')),
            h('p', { className: 'ky-phase-goal' }, t('phase.' + s.phase.id + '.goal')),
            h('p', { className: 'ky-small ky-muted', style: { margin: '6px 0 0' } }, t('today.newStart') + '：' + t('tier.' + newStartTier)),
            h('div', { className: 'ky-next' }, h('strong', null, t('today.nextAction')), t(nextKey)),
          ),
          h('div', { className: 'ky-countdown' },
            h('div', { className: 'ky-countdown-num' }, String(s.daysLeft)),
            h('div', { className: 'ky-countdown-label' }, t('today.countdownSuffix') + ' ' + s.examDate),
          ),
        ),
        s.latestDiagnostic === null ? h('div', { className: 'ky-notice', style: { marginBottom: '14px' } },
          h('span', null, t('today.diagnosticHint') + ' '),
          h('button', { type: 'button', className: 'ky-link', onClick: () => props.onTab('settings') }, t('today.goDiagnostic')),
        ) : null,
        (() => {
          const foundation = s.vocabulary.byTier && s.vocabulary.byTier.foundation
          const remainingFoundation = foundation ? foundation.total - foundation.started - (foundation.known || 0) : 0
          return remainingFoundation >= 100 && s.vocabulary.started + s.vocabulary.known < 500
            ? h('div', { className: 'ky-notice', style: { marginBottom: '14px' } },
              h('span', null, t('today.skipBasicsDesc') + ' '),
              h('button', { type: 'button', className: 'ky-link', onClick: skipBasics, disabled: skipping }, skipping ? t('common.loading') : t('today.skipBasicsAction')),
            )
            : null
        })(),
        allowance.throttled ? h('div', { className: 'ky-notice ky-notice-warn', style: { marginBottom: '14px' } },
          t('today.throttleTitle') + '：' + t('today.throttleGeneric'),
        ) : null,
        h('div', { className: 'ky-stats' },
          h(StatCard, { label: t('today.statDue'), value: String(due), sub: due === 0 ? t('today.reviewDone') : null }),
          h(StatCard, { label: t('today.statNew'), value: today.newIntroduced + ' / ' + allowance.effectiveLimit, sub: t('today.newRemaining') + ' ' + allowance.remaining + ' ' + t('common.words') }),
          h(StatCard, { label: t('today.statMinutes'), value: minutes(today.studyMinutes) + ' / ' + s.settings.dailyMinutes + ' ' + t('common.minutes') }),
          h(StatCard, { label: t('today.statAccuracy'), value: pct(s.weekly.accuracy), sub: t('today.statStreak') + ' ' + s.streakDays + ' ' + t('common.days') }),
        ),
        h('div', { className: 'ky-actions' },
          h('button', { type: 'button', className: 'ky-btn ky-btn-primary', disabled: busyAction !== '' || due === 0, onClick: () => onStudy('review') },
            busyAction === 'review' ? t('common.loading') : t('today.startReview') + (due > 0 ? '（' + due + '）' : ''),
          ),
          h('button', { type: 'button', className: 'ky-btn', disabled: busyAction !== '' || allowance.remaining === 0, onClick: () => onStudy('new') },
            busyAction === 'new' ? t('common.loading') : t('today.startNew') + (allowance.remaining > 0 ? '（' + allowance.remaining + '）' : ''),
          ),
          h('button', { type: 'button', className: 'ky-btn', onClick: launchChat }, t('today.startChat')),
        ),
        h('div', { className: 'ky-two-col' },
          h('section', { className: 'ky-card' },
            h('h3', { className: 'ky-card-title' }, t('today.tasks')),
            h('ul', { className: 'ky-task-list' },
              h('li', { key: 'review', className: 'ky-task' },
                h('span', { className: 'ky-task-mark' + (due === 0 ? ' done' : '') , 'aria-hidden': true }, due === 0 ? '✓' : ''),
                h('span', { className: 'ky-task-main' }, t('today.taskReview'), h('div', { className: 'ky-task-sub' }, due === 0 ? t('today.reviewDone') : t('today.statDue') + ' ' + due)),
                h('span', { className: 'ky-badge' + (due === 0 ? ' ky-badge-ok' : '') }, due === 0 ? t('today.done') : t('today.pending')),
              ),
              h('li', { key: 'new', className: 'ky-task' },
                h('span', { className: 'ky-task-mark' + (allowance.remaining === 0 ? ' done' : ''), 'aria-hidden': true }, allowance.remaining === 0 ? '✓' : ''),
                h('span', { className: 'ky-task-main' }, t('today.taskNew'), h('div', { className: 'ky-task-sub' }, allowance.remaining === 0 ? t('today.newNone') : t('today.newRemaining') + ' ' + allowance.remaining + ' ' + t('common.words') + ' / ' + allowance.effectiveLimit)),
                h('span', { className: 'ky-badge' + (allowance.remaining === 0 ? ' ky-badge-ok' : '') }, allowance.remaining === 0 ? t('today.done') : t('today.pending')),
              ),
              h('li', { key: 'chat', className: 'ky-task' },
                h('span', { className: 'ky-task-mark' + (today.sessions > 0 ? ' done' : ''), 'aria-hidden': true }, today.sessions > 0 ? '✓' : ''),
                h('span', { className: 'ky-task-main' }, t('today.taskChat'), h('div', { className: 'ky-task-sub' }, today.sessions > 0 ? t('today.aiDone') : t('today.aiPending'))),
                h('span', { className: 'ky-badge' + (today.sessions > 0 ? ' ky-badge-ok' : '') }, today.sessions > 0 ? t('today.done') : t('today.pending')),
              ),
            ),
            h('p', { className: 'ky-small ky-muted', style: { margin: '12px 0 0' } }, t('today.skipHint')),
            h('p', { className: 'ky-small ky-muted', style: { margin: '6px 0 0' } }, t('today.chatHint')),
          ),
          h('section', { className: 'ky-card' },
            h('h3', { className: 'ky-card-title' }, t('today.forecast')),
            forecast.some((d) => d.count > 0)
              ? h('div', { className: 'ky-bars', style: { height: '110px' } },
                forecast.map((d, i) => {
                  const max = Math.max(1, ...forecast.map((f) => f.count))
                  return h('div', { key: d.date, className: 'ky-bar-col', title: d.date + ' · ' + d.count + ' ' + t('common.words') },
                    h('span', { className: 'ky-bar-value' }, d.count > 0 ? String(d.count) : ''),
                    h('i', { className: 'ky-bar-fill', style: { height: Math.max(2, Math.round(d.count / max * 100)) + '%' } }),
                    h('span', { className: 'ky-bar-label' }, i === 0 ? t('progress.today') : dateShort(d.date)),
                  )
                }),
              )
              : h('p', { className: 'ky-muted ky-small', style: { margin: 0 } }, t('today.forecastEmpty')),
            h('div', { className: 'ky-notice', style: { marginTop: '14px' } },
              h('strong', { style: { fontWeight: 600 } }, t('today.currentPhase') + ' · ' + t('phase.' + s.phase.id + '.name')),
              h('br'),
              t('phase.' + s.phase.id + '.goal'),
            ),
          ),
        ),
      )
    }

    function WordsTab({ t, showToast, refreshKey }) {
      const [input, setInput] = useState('')
      const [retryKey, setRetryKey] = useState(0)
      const [query, setQuery] = useState('')
      const [status, setStatus] = useState('all')
      const [tier, setTier] = useState('all')
      const [page, setPage] = useState(1)
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState('')
      const [selected, setSelected] = useState('')
      const [detail, setDetail] = useState(null)
      const [detailLoading, setDetailLoading] = useState(false)
      const [pageSize] = useState(30)

      const load = useCallback(async (targetPage) => {
        setLoading(true)
        setError('')
        try {
          const result = await rpc('dictionary', { query, status, tier, page: targetPage, pageSize })
          setData(result)
        } catch (e) {
          setError(e.message || t('common.error'))
        } finally {
          setLoading(false)
        }
      }, [query, status, tier, pageSize, t])

      useEffect(() => {
        let alive = true
        setLoading(true)
        rpc('dictionary', { query, status, tier, page, pageSize })
          .then((result) => { if (alive) { setData(result); setError('') } })
          .catch((e) => { if (alive) setError(e.message || t('common.error')) })
          .finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [query, status, tier, page, pageSize, t, refreshKey, retryKey])

      const search = () => { setPage(1); setQuery(input.trim()) }

      const openWord = async (word) => {
        setSelected(word)
        setDetailLoading(true)
        setDetail(null)
        try {
          const result = await rpc('lookup', { word })
          setDetail(result)
        } catch (e) {
          showToast(e.message || t('common.error'))
        } finally {
          setDetailLoading(false)
        }
      }

      const restore = async (word) => {
        try {
          await rpc('unmarkKnown', { word })
          showToast(t('vocab.restoreDone'))
          openWord(word)
          load(page)
        } catch (e) {
          showToast(e.message || t('common.error'))
        }
      }

      const rows = data ? data.rows : []
      return h('div', null,
        h('div', { className: 'ky-toolbar' },
          h('input', {
            className: 'ky-input', value: input, placeholder: t('vocab.search'), 'aria-label': t('vocab.search'),
            onChange: (e) => setInput(e.target.value),
            onKeyDown: (e) => { if (e.key === 'Enter') search() },
          }),
          h('button', { type: 'button', className: 'ky-btn', onClick: search }, t('vocab.searchButton')),
          h('select', { className: 'ky-select', value: status, 'aria-label': t('vocab.statusAll'), onChange: (e) => { setPage(1); setStatus(e.target.value) } },
            ['all', 'unseen', 'learning', 'review', 'due', 'known', 'mastered'].map((v) => h('option', { key: v, value: v }, t(v === 'all' ? 'vocab.statusAll' : v === 'due' ? 'vocab.statusDue' : v === 'mastered' ? 'vocab.statusMastered' : 'vocab.status' + v.charAt(0).toUpperCase() + v.slice(1)))),
          ),
          h('select', { className: 'ky-select', value: tier, 'aria-label': t('vocab.tierAll'), onChange: (e) => { setPage(1); setTier(e.target.value) } },
            h('option', { value: 'all' }, t('vocab.tierAll')),
            ['foundation', 'core', 'extended'].map((v) => h('option', { key: v, value: v }, t('tier.' + v))),
          ),
        ),
        error ? h('div', { className: 'ky-error-text', role: 'alert', style: { marginBottom: '8px' } },
          error + ' ',
          h('button', { type: 'button', className: 'ky-link', onClick: () => setRetryKey((k) => k + 1) }, t('common.retry')),
        ) : null,
        h('div', { className: 'ky-two-col' },
          h('div', null,
            h('div', { className: 'ky-word-list' },
              loading && !data ? h('div', { className: 'ky-notice', style: { margin: '12px' } }, t('vocab.loading')) : null,
              !loading && !error && rows.length === 0 ? h('div', { className: 'ky-notice', style: { margin: '12px' } }, t('vocab.empty')) : null,
              rows.map((row) => h('button', {
                key: row.word, type: 'button', className: 'ky-word-row', 'aria-current': selected === row.word, onClick: () => openWord(row.word),
              },
                h('span', { className: 'ky-word-name' }, row.word),
                h('span', { className: 'ky-word-meaning' }, row.meaning),
                h('span', { className: 'ky-word-side' },
                  h('span', { className: statusBadgeClass(row.mastered ? 'mastered' : row.status) }, t(row.mastered ? 'mastered.label' : statusKey(row.status))),
                  row.dueInMs !== null ? h('span', { className: 'ky-small ky-muted' }, dueText(row.dueAt, t)) : null,
                ),
              )),
            ),
            data ? h('div', { className: 'ky-pager' },
              h('button', { type: 'button', className: 'ky-btn ky-btn-small', disabled: page <= 1 || loading, onClick: () => setPage(page - 1) }, t('vocab.prev')),
              h('span', null, t('vocab.page') + ' ' + data.page + ' / ' + data.pages + ' · ' + data.total + ' ' + t('common.words')),
              h('button', { type: 'button', className: 'ky-btn ky-btn-small', disabled: page >= data.pages || loading, onClick: () => setPage(page + 1) }, t('vocab.next')),
            ) : null,
          ),
          h('section', { className: 'ky-card ky-detail' },
            h('h3', { className: 'ky-card-title' }, t('vocab.detail')),
            detailLoading ? h('p', { className: 'ky-muted ky-small' }, t('vocab.loading')) : null,
            !detailLoading && !detail ? h('p', { className: 'ky-muted ky-small' }, t('vocab.selectHint')) : null,
            detail && detail.found === false ? h('p', { className: 'ky-muted ky-small' }, t('vocab.notFound')) : null,
            detail && detail.found ? h('div', null,
              h('div', { className: 'ky-detail-word' }, detail.word),
              h('div', { className: 'ky-detail-phonetic' }, detail.phonetic || '—'),
              h('div', { className: 'ky-chips', style: { marginTop: '10px' } },
                h('span', { className: 'ky-badge ky-badge-brand' }, t('tier.' + detail.tier)),
                h('span', { className: 'ky-badge' }, t(detail.mastered ? 'mastered.label' : statusKey(detail.status))),
                detail.matchedForm ? h('span', { className: 'ky-badge' }, detail.query + ' → ' + detail.word) : null,
              ),
              h('dl', { className: 'ky-dl' },
                h('dt', null, t('vocab.nextReview')),
                h('dd', null, detail.status === 'unseen' || detail.status === 'known' ? '—' : dueText(detail.dueAt, t) + (detail.dueAt ? ' · ' + formatDateTime(detail.dueAt, '') : '')),
                h('dt', null, t('vocab.errors')),
                h('dd', null, String(detail.errorCount || 0)),
                detail.lastWrong ? h('span', null, h('dt', null, t('vocab.lastWrong')), h('dd', null, detail.lastWrong)) : null,
                h('dt', null, t('vocab.introduced')),
                h('dd', null, formatDateTime(detail.introducedAt, '—')),
                h('dt', null, t('vocab.frequency')),
                h('dd', null, detail.frequencyRank == null ? '—' : String(detail.frequencyRank)),
                detail.forms ? h('span', null, h('dt', null, t('vocab.forms')), h('dd', null, detail.forms)) : null,
              ),
              h('div', { className: 'ky-chips', style: { marginTop: '12px' } },
                (detail.tags || []).map((tag) => h('span', { key: tag, className: 'ky-badge' }, tag)),
              ),
              h('h4', { className: 'ky-small ky-muted', style: { margin: '14px 0 0', fontWeight: 500 } }, t('vocab.meanings')),
              h('ul', { className: 'ky-meaning-list' }, (detail.meanings || []).map((m, i) => h('li', { key: i }, m))),
              detail.isKnown ? h('div', { style: { marginTop: '14px' } },
                h('button', { type: 'button', className: 'ky-btn ky-btn-small', onClick: () => restore(detail.word) }, t('vocab.unmarkKnown')),
              ) : null,
            ) : null,
          ),
        ),
      )
    }

    function ErrorsTab({ t, showToast, refreshKey }) {
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState('')
      const [retryKey, setRetryKey] = useState(0)
      useEffect(() => {
        let alive = true
        setLoading(true)
        rpc('errors', { limit: 300 }).then((r) => { if (alive) { setData(r); setError('') } }).catch((e) => { if (alive) setError(e.message || t('common.error')) }).finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [t, refreshKey, retryKey])
      const items = data ? data.items : []
      return h('div', null,
        h('p', { className: 'ky-muted ky-small', style: { marginTop: 0 } }, t('errors.subtitle')),
        error ? h('div', { className: 'ky-error-text', role: 'alert', style: { marginBottom: '8px' } },
          error + ' ',
          h('button', { type: 'button', className: 'ky-link', onClick: () => setRetryKey((k) => k + 1) }, t('common.retry')),
        ) : null,
        loading && !data ? h('div', { className: 'ky-notice' }, t('common.loading')) : null,
        !loading && !error && data && items.length === 0 ? h('div', { className: 'ky-notice' }, t('errors.empty')) : null,
        data && items.length > 0 ? h('div', { className: 'ky-error-list' },
          items.map((item, i) => h('div', { key: item.word + i, className: 'ky-error-row' },
            h('div', null,
              h('div', { className: 'ky-error-word' }, item.word),
              h('div', { className: 'ky-error-meaning' }, item.meaning || (item.meanings && item.meanings[0]) || ''),
              item.lastWrong ? h('div', { className: 'ky-small ky-muted', style: { marginTop: '4px' } }, t('errors.lastWrong') + '：' + item.lastWrong) : null,
            ),
            h('div', { className: 'ky-error-meta' },
              h('div', null, t('errors.count') + ' ' + item.errorCount + ' ' + t('errors.times')),
              h('div', null, t('errors.lastAt') + ' ' + formatDateTime(item.lastAt, '—')),
            ),
          )),
        ) : null,
      )
    }

    function ProgressTab({ t, showToast, refreshKey }) {
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState('')
      const [retryKey, setRetryKey] = useState(0)
      useEffect(() => {
        let alive = true
        setLoading(true)
        rpc('progress', { days: 14 }).then((r) => { if (alive) { setData(r); setError('') } }).catch((e) => { if (alive) setError(e.message || t('common.error')) }).finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [t, refreshKey, retryKey])
      if (loading && !data) return h('div', { className: 'ky-notice' }, t('common.loading'))
      if (error && !data) return h('div', { className: 'ky-error-text', role: 'alert' },
        error + ' ',
        h('button', { type: 'button', className: 'ky-link', onClick: () => setRetryKey((k) => k + 1) }, t('common.retry')),
      )
      if (!data) return null
      const d = data
      const tiers = ['foundation', 'core', 'extended']
      return h('div', null,
        error ? h('div', { className: 'ky-error-text', role: 'alert', style: { marginBottom: '8px' } },
          error + ' ',
          h('button', { type: 'button', className: 'ky-link', onClick: () => setRetryKey((k) => k + 1) }, t('common.retry')),
        ) : null,
        h('div', { className: 'ky-stats' },
          h(StatCard, { label: t('progress.started'), value: String(d.totals.started), sub: '/ ' + d.vocabulary.libraryTotal }),
          h(StatCard, { label: t('progress.mastered'), value: String(d.totals.mastered) }),
          h(StatCard, { label: t('progress.accuracy'), value: pct(d.totals.accuracy) }),
          h(StatCard, { label: t('progress.streak'), value: d.totals.streakDays + ' ' + t('progress.unitDay') }),
          h(StatCard, { label: t('progress.studyDays'), value: String(d.totals.studyDays) }),
          h(StatCard, { label: t('progress.minutes'), value: minutes(d.totals.studyMinutes) }),
        ),
        h('section', { className: 'ky-card' },
          h('h3', { className: 'ky-card-title' }, t('progress.tiers')),
          h('div', { className: 'ky-tier-grid' },
            tiers.map((tier) => {
              const v = d.vocabulary.byTier[tier] || { total: 0, started: 0, mastered: 0 }
              return h('div', { key: tier, className: 'ky-tier' },
                h('div', { className: 'ky-tier-top' },
                  h('span', null, t('progress.tier' + tier.charAt(0).toUpperCase() + tier.slice(1))),
                  h('span', { className: 'ky-muted' }, v.started + ' / ' + v.total),
                ),
                h(ProgressBar, { value: v.started, max: v.total }),
                h('div', { className: 'ky-small ky-muted', style: { marginTop: '6px' } }, t('progress.mastered') + ' ' + v.mastered),
              )
            }),
          ),
        ),
        h('div', { className: 'ky-two-col', style: { marginTop: '14px' } },
          h('section', { className: 'ky-card' },
            h('h3', { className: 'ky-card-title' }, t('progress.daily')),
            d.daily.some((x) => x.studyMinutes > 0) ? h(Bars, { data: d.daily, valueKey: 'studyMinutes', labelKey: 'date', t }) : h('p', { className: 'ky-muted ky-small' }, t('progress.chartEmpty')),
          ),
          h('section', { className: 'ky-card' },
            h('h3', { className: 'ky-card-title' }, t('progress.forecast')),
            d.forecast.some((x) => x.count > 0)
              ? h('div', { className: 'ky-bars', style: { height: '104px' } },
                d.forecast.map((f, i) => {
                  const max = Math.max(1, ...d.forecast.map((x) => x.count))
                  return h('div', { key: f.date, className: 'ky-bar-col', title: f.date + ' · ' + f.count + ' ' + t('common.words') },
                    h('span', { className: 'ky-bar-value' }, f.count > 0 ? String(f.count) : ''),
                    h('i', { className: 'ky-bar-fill', style: { height: Math.max(2, Math.round(f.count / max * 100)) + '%' } }),
                    h('span', { className: 'ky-bar-label' }, i === 0 ? t('progress.today') : dateShort(f.date)),
                  )
                }),
              )
              : h('p', { className: 'ky-muted ky-small' }, t('today.forecastEmpty')),
          ),
        ),
        h('section', { className: 'ky-card' },
          h('h3', { className: 'ky-card-title' }, t('progress.weekly')),
          h('p', { className: 'ky-small', style: { margin: 0 } },
            t('progress.weeklyLine') + ' ' + d.weekly.newIntroduced + ' · ' + t('progress.weeklyReview') + ' ' + d.weekly.reviewed + ' · ' + t('progress.weeklyAccuracy') + ' ' + pct(d.weekly.accuracy) + ' · ' + minutes(d.weekly.studyMinutes) + ' ' + t('progress.unitMin'),
          ),
        ),
        d.weakWords && d.weakWords.length > 0 ? h('section', { className: 'ky-card' },
          h('h3', { className: 'ky-card-title' }, t('progress.weak')),
          h('div', { className: 'ky-chips' },
            d.weakWords.map((item) => h('span', { key: item.word, className: 'ky-badge ky-badge-warn' }, item.word + ' × ' + item.errorCount)),
          ),
        ) : null,
        h('div', { className: 'ky-two-col', style: { marginTop: '14px' } },
          h('section', { className: 'ky-card' },
            h('h3', { className: 'ky-card-title' }, t('progress.diagnostic')),
            d.latestDiagnostic ? h('div', null,
              h('p', { className: 'ky-small', style: { margin: '0 0 6px' } },
                t('progress.estimated') + '：' + d.latestDiagnostic.estimatedVocab + ' ' + t('common.words') + ' · ' + t('progress.answered') + ' ' + d.latestDiagnostic.answered + ' · ' + t('progress.known') + ' ' + d.latestDiagnostic.known,
              ),
              h('div', { className: 'ky-chips' },
                tiers.map((tier) => {
                  const v = d.latestDiagnostic.byTier && d.latestDiagnostic.byTier[tier]
                  return h('span', { key: tier, className: 'ky-badge' }, t('tier.' + tier) + ' ' + (v ? v.known + '/' + v.total : '—'))
                }),
              ),
              h('p', { className: 'ky-small ky-muted', style: { margin: '8px 0 0' } }, t('progress.note')),
            ) : h('p', { className: 'ky-muted ky-small', style: { margin: 0 } }, t('progress.noDiagnostic')),
          ),
          h('section', { className: 'ky-card' },
            h('h3', { className: 'ky-card-title' }, t('progress.sessions')),
            d.recentSessions.length === 0 ? h('p', { className: 'ky-muted ky-small', style: { margin: 0 } }, t('progress.noSessions')) : h('div', null,
              d.recentSessions.map((session) => h('div', { key: session.id, className: 'ky-session-item' },
                h('div', { className: 'ky-session-head' },
                  h('span', null, t('activity.' + session.activity) + ' · ' + session.minutes + ' ' + t('progress.unitMin')),
                  h('span', null, formatDateTime(new Date(session.createdAt).toISOString(), '')),
                ),
                h('div', null, session.summary),
                session.nextStep ? h('div', { className: 'ky-muted', style: { marginTop: '3px' } }, t('today.nextAction') + '：' + session.nextStep) : null,
              )),
            ),
          ),
        ),
      )
    }

    function DiagnosticPanel({ t, onDone, onReload, showToast }) {
      const [sample, setSample] = useState(null)
      const [index, setIndex] = useState(0)
      const [revealed, setRevealed] = useState(false)
      const [answers, setAnswers] = useState([])
      const [result, setResult] = useState(null)
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const [starting, setStarting] = useState(false)

      const start = async () => {
        setStarting(true)
        setError('')
        try {
          const data = await rpc('diagnosticSample')
          setSample(data)
          setIndex(0)
          setRevealed(false)
          setAnswers([])
          setResult(null)
        } catch (e) { setError(e.message || t('common.error')) } finally { setStarting(false) }
      }

      const answer = (known) => {
        if (!sample) return
        const word = sample.words[index]
        const nextAnswers = [...answers, { word: word.word, known }]
        setAnswers(nextAnswers)
        if (index + 1 >= sample.words.length) {
          submit(nextAnswers)
        } else {
          setIndex(index + 1)
          setRevealed(false)
        }
      }

      const submit = async (finalAnswers) => {
        setBusy(true)
        setError('')
        try {
          const r = await rpc('diagnosticSubmit', { answers: finalAnswers })
          setResult(r)
          onReload()
          showToast(t('settings.diagnosticSaved'))
        } catch (e) { setError(e.message || t('common.error')) } finally { setBusy(false) }
      }

      if (result) {
        return h('div', { className: 'ky-card' },
          h('h3', { className: 'ky-card-title' }, t('settings.diagnosticResultTitle')),
          h('div', { className: 'ky-stats', style: { marginBottom: '12px' } },
            h(StatCard, { label: t('settings.diagnosticResultVocab'), value: String(result.estimatedVocab) }),
            h(StatCard, { label: t('settings.diagnosticResultKnown'), value: result.known + ' / ' + result.answered }),
          ),
          h('div', { className: 'ky-chips' },
            ['foundation', 'core', 'extended'].map((tier) => {
              const v = result.byTier && result.byTier[tier]
              return h('span', { key: tier, className: 'ky-badge' }, t('tier.' + tier) + ' ' + (v ? v.known + '/' + v.total : '—'))
            }),
          ),
          result.newWordOrder && result.newWordOrder[0] ? h('p', { className: 'ky-small', style: { marginBottom: 0 } }, t('today.newStart') + '：' + t('tier.' + result.newWordOrder[0].tier)) : null,
          h('p', { className: 'ky-small ky-muted' }, t('settings.diagnosticNote')),
          h('div', { className: 'ky-actions', style: { marginBottom: 0 } },
            h('button', { type: 'button', className: 'ky-btn', onClick: start }, t('settings.diagnosticAgain')),
            h('button', { type: 'button', className: 'ky-btn ky-btn-primary', onClick: onDone }, t('settings.diagnosticDone')),
          ),
        )
      }

      if (!sample) {
        return h('div', { className: 'ky-card' },
          h('h3', { className: 'ky-card-title' }, t('settings.diagnosticTitle')),
          h('p', { className: 'ky-small ky-muted', style: { marginTop: 0 } }, t('settings.diagnosticDesc')),
          error ? h('div', { className: 'ky-error-text', role: 'alert' }, error) : null,
          h('button', { type: 'button', className: 'ky-btn ky-btn-primary', disabled: starting, onClick: start }, starting ? t('common.loading') : t('settings.startDiagnostic')),
        )
      }

      if (sample.words.length === 0) {
        return h('div', { className: 'ky-card' },
          h('h3', { className: 'ky-card-title' }, t('settings.diagnosticTitle')),
          h('p', { className: 'ky-small ky-muted' }, t('study.empty')),
          h('button', { type: 'button', className: 'ky-btn', onClick: onDone }, t('common.close')),
        )
      }

      const word = sample.words[index]
      return h('div', { className: 'ky-card' },
        h('div', { className: 'ky-row' },
          h('h3', { className: 'ky-card-title', style: { margin: 0 } }, t('settings.diagnosticTitle')),
          h('span', { className: 'ky-small ky-muted' }, t('settings.diagnosticProgress') + ' ' + (index + 1) + ' / ' + sample.words.length),
        ),
        h('div', { className: 'ky-progress', style: { marginTop: '10px' } }, h('i', { style: { width: Math.round(index / sample.words.length * 100) + '%' } })),
        h('div', { className: 'ky-diag-box' },
          h('div', { className: 'ky-diag-word' }, word.word),
          h('div', { className: 'ky-detail-phonetic' }, word.phonetic || ''),
          h('div', { className: 'ky-chips', style: { justifyContent: 'center', marginTop: '8px' } }, h('span', { className: 'ky-badge ky-badge-brand' }, t('tier.' + word.tier))),
          revealed ? h('ul', { className: 'ky-study-meanings', style: { textAlign: 'left' } }, (word.meanings || []).map((m, i) => h('li', { key: i }, m))) : null,
          h('div', { className: 'ky-diag-actions' },
            h('button', { type: 'button', className: 'ky-btn ky-btn-small', onClick: () => setRevealed(!revealed) }, revealed ? t('study.showAgain') : t('settings.diagnosticReveal')),
            h('button', { type: 'button', className: 'ky-btn ky-btn-primary', disabled: busy, onClick: () => answer(true) }, t('settings.diagnosticKnow')),
            h('button', { type: 'button', className: 'ky-btn', disabled: busy, onClick: () => answer(false) }, t('settings.diagnosticNotKnow')),
          ),
        ),
        h('p', { className: 'ky-small ky-muted' }, t('settings.diagnosticNote')),
        error ? h('div', { className: 'ky-error-text', role: 'alert' }, error) : null,
        busy ? h('div', { className: 'ky-notice' }, t('common.loading')) : null,
      )
    }

    function SettingsTab({ boot, t, onReload, showToast }) {
      const settings = boot.status.settings
      const [form, setForm] = useState({ examDate: settings.examDate, dailyMinutes: settings.dailyMinutes, newLimit: settings.newLimit })
      const [saving, setSaving] = useState(false)
      const [diagnosing, setDiagnosing] = useState(false)
      const [exporting, setExporting] = useState(false)
      const [error, setError] = useState('')
      useEffect(() => {
        setForm({ examDate: settings.examDate, dailyMinutes: settings.dailyMinutes, newLimit: settings.newLimit })
      }, [settings.examDate, settings.dailyMinutes, settings.newLimit])

      const dirty = form.examDate !== settings.examDate || Number(form.dailyMinutes) !== settings.dailyMinutes || Number(form.newLimit) !== settings.newLimit
      const save = async () => {
        setSaving(true)
        setError('')
        try {
          const result = await rpc('updateSettings', { examDate: form.examDate, dailyMinutes: Number(form.dailyMinutes), newLimit: Number(form.newLimit) })
          showToast(result.unchanged ? t('settings.unchanged') : t('settings.saved'))
          if (!result.unchanged) await onReload()
        } catch (e) { setError(e.message || t('common.error')) } finally { setSaving(false) }
      }
      const exportData = async () => {
        setExporting(true)
        setError('')
        try {
          const data = await rpc('export')
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'kaoyan-english-backup-' + (boot.status.date || 'export') + '.json'
          a.click()
          setTimeout(() => URL.revokeObjectURL(url), 1000)
          showToast(t('settings.exported'))
        } catch (e) { setError(e.message || t('common.error')) } finally { setExporting(false) }
      }
      const latest = boot.status.latestDiagnostic
      return h('div', null,
        diagnosing ? h(DiagnosticPanel, { t, onDone: () => setDiagnosing(false), onReload, showToast }) : h('div', null,
          h('section', { className: 'ky-card' },
            h('h3', { className: 'ky-card-title' }, t('settings.title')),
            h('div', { className: 'ky-form' },
              h('label', { className: 'ky-field' }, t('settings.examDate'),
                h('input', { type: 'date', value: form.examDate, onChange: (e) => setForm({ ...form, examDate: e.target.value }) })),
              h('label', { className: 'ky-field' }, t('settings.dailyMinutes'),
                h('input', { type: 'number', min: 15, max: 180, value: form.dailyMinutes, onChange: (e) => setForm({ ...form, dailyMinutes: e.target.value }) })),
              h('label', { className: 'ky-field' }, t('settings.newLimit'),
                h('input', { type: 'number', min: 5, max: 60, value: form.newLimit, onChange: (e) => setForm({ ...form, newLimit: e.target.value }) })),
            ),
            h('p', { className: 'ky-small ky-muted', style: { marginTop: 0 } }, t('settings.note')),
            error ? h('div', { className: 'ky-error-text', role: 'alert' }, error) : null,
            h('button', { type: 'button', className: 'ky-btn ky-btn-primary', disabled: saving || !dirty, onClick: save }, saving ? t('settings.saving') : t('settings.save')),
          ),
          h('section', { className: 'ky-card' },
            h('h3', { className: 'ky-card-title' }, t('settings.diagnosticTitle')),
            h('p', { className: 'ky-small ky-muted', style: { marginTop: 0 } }, t('settings.diagnosticDesc')),
            latest ? h('div', { className: 'ky-notice', style: { marginBottom: '12px' } },
              t('settings.lastDiagnostic') + '：' + formatDateTime(new Date(latest.createdAt).toISOString(), '') + ' · ' + t('progress.estimated') + ' ' + latest.estimatedVocab + ' ' + t('common.words') + ' · ' + t('progress.known') + ' ' + latest.known + '/' + latest.answered,
            ) : null,
            h('button', { type: 'button', className: 'ky-btn', onClick: () => setDiagnosing(true) }, latest ? t('settings.diagnosticAgain') : t('settings.startDiagnostic')),
          ),
          h('section', { className: 'ky-card' },
            h('h3', { className: 'ky-card-title' }, t('settings.dataTitle')),
            h('p', { className: 'ky-small ky-muted', style: { marginTop: 0 } }, t('settings.dataNote')),
            h('button', { type: 'button', className: 'ky-btn', disabled: exporting, onClick: exportData }, exporting ? t('settings.exporting') : t('settings.export')),
            h('p', { className: 'ky-small ky-muted', style: { marginBottom: 0 } }, t('settings.sourceNote')),
          ),
        ),
      )
    }

    function CoachPage(props) {
      const t = useMemo(() => makeT(props.t), [props.t])
      const tRef = useRef(t)
      tRef.current = t
      const openChat = props.openChat
      const [boot, setBoot] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState('')
      const [tab, setTab] = useState('today')
      const [study, setStudy] = useState(null)
      const [busyAction, setBusyAction] = useState('')
      const [refreshKey, setRefreshKey] = useState(0)
      const [toast, setToast] = useState('')

      const loadBoot = useCallback(async (silent) => {
        if (!silent) setLoading(true)
        try {
          const data = await rpc('bootstrap')
          setBoot(data)
          setError('')
        } catch (e) {
          setError(e.message || tRef.current('common.loadError'))
        } finally {
          setLoading(false)
        }
      }, [])

      useEffect(() => { loadBoot() }, [loadBoot])
      useEffect(() => {
        if (!toast) return undefined
        const timer = setTimeout(() => setToast(''), 4200)
        return () => clearTimeout(timer)
      }, [toast])
      const showToast = useCallback((message) => setToast(String(message || '')), [])

      const openStudy = async (type) => {
        if (busyAction) return
        setBusyAction(type)
        showToast('')
        try {
          const result = type === 'review' ? await rpc('dueQueue', { limit: 100 }) : await rpc('newQueue')
          if (!result.items || result.items.length === 0) {
            showToast(t(type === 'review' ? 'today.noDue' : 'today.noNew'))
            await loadBoot(true)
          } else {
            setStudy({ type, items: result.items })
          }
        } catch (e) { showToast(e.message || t('common.error')) } finally { setBusyAction('') }
      }

      const closeStudy = async () => {
        setStudy(null)
        setTab('today')
        await loadBoot(true)
      }

      const openChatSafely = (prompt) => {
        try {
          if (typeof openChat !== 'function') throw new Error('workspace service missing')
          openChat(prompt)
        } catch (_) { showToast(t('today.chatStartError')) }
      }

      const tabs = ['today', 'vocab', 'errors', 'progress', 'settings'].map((id) => ({ id, label: t('tab.' + id) }))

      let content = null
      if (study) {
        content = h(StudySession, { study, t, onExit: closeStudy })
      } else if (loading && !boot) {
        content = h('div', { className: 'ky-notice' }, t('common.loading'))
      } else if (error && !boot) {
        content = h('div', { className: 'ky-notice' },
          h('div', { className: 'ky-error-text', role: 'alert' }, error),
          h('button', { type: 'button', className: 'ky-btn', style: { marginTop: '10px' }, onClick: () => loadBoot() }, t('common.retry')),
        )
      } else if (boot) {
        const tabContent = tab === 'today'
          ? h(TodayTab, { boot, t, openChat, onReload: loadBoot, onStudy: openStudy, showToast, busyAction, onTab: setTab })
          : tab === 'vocab'
            ? h(WordsTab, { t, showToast, refreshKey })
            : tab === 'errors'
              ? h(ErrorsTab, { t, showToast, refreshKey })
              : tab === 'progress'
                ? h(ProgressTab, { t, showToast, refreshKey })
                : h(SettingsTab, { boot, t, onReload: loadBoot, showToast })
        content = h('div', null,
          h('div', { className: 'ky-tabs', role: 'tablist', 'aria-label': t('page.title') },
            tabs.map((item) => h('button', {
              key: item.id, type: 'button', role: 'tab', className: 'ky-tab', 'aria-selected': tab === item.id, onClick: () => setTab(item.id),
            }, item.label)),
          ),
          tabContent,
        )
      }

      return h('div', { className: 'ky-root' },
        h('style', null, CSS),
        h('div', { className: 'ky-scroll' },
          h('div', { className: 'ky-page' },
            h('header', { className: 'ky-header' },
              h('div', null,
                h('h1', { className: 'ky-title' }, t('page.title')),
                h('p', { className: 'ky-subtitle' }, t('page.subtitle')),
              ),
              h('div', { className: 'ky-header-actions' },
                boot ? h('span', { className: 'ky-badge' }, t('today.statStreak') + ' ' + boot.status.streakDays + ' ' + t('common.days')) : null,
                h('button', { type: 'button', className: 'ky-btn ky-btn-small', onClick: () => { setRefreshKey((k) => k + 1); loadBoot(true) }, disabled: loading }, loading ? '…' : t('common.refresh')),
              ),
            ),
            error && boot ? h('div', { className: 'ky-error-text', role: 'alert', style: { marginBottom: '10px' } }, error) : null,
            content,
          ),
        ),
        toast ? h('div', { className: 'ky-toast', role: 'status', 'aria-live': 'polite' }, toast) : null,
      )
    }

    return {
      inject: ['slots', 'locale', 'uiWorkspace'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'kaoyan-english: dictionaries')
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({
            openChat: (prompt) => ctx.uiWorkspace.startSession(undefined, { prompt, whenDraftExists: 'keep' }),
          }),
        }, CoachPage))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 20,
          locale: NS,
          label: () => t('panel.title'),
        }, SidebarIcon))
      },
    }
  },
})
