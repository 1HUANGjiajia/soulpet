import type { MoodId } from '@/types'

/**
 * 「潮汐来信」的本地假回信。
 * 不请求后端、不调用 AI、不读写数据库；只按选中的潮色与信里的几个关键词，
 * 从写好的温柔句子里拼出一封短短的回信。
 */
export interface TideReply {
  id: string
  mood: MoodId
  paragraphs: string[]
  closing: string
  signature: string
  createdAt: string
}

export interface TideReplyInput {
  content: string
  mood: MoodId
  now?: Date
}

const SIGNATURE = '—— 在月潮下等你的棉花糖'

const MOOD_OPENINGS: Record<MoodId, readonly string[]> = {
  开心: [
    '信里那点轻快，我隔着潮水也听见了。今天的你，像月亮身边最亮的那圈潮光，不用急着把这份好心情藏起来。',
    '读你的信时，海面好像也亮了一点。开心不用多大，只要是真的，就值得被好好记住。',
  ],
  平静: [
    '你说此刻很平静。海面很平，我陪你慢慢浮一会儿，什么都不说也可以。',
    '读到最后，我的心也跟着慢了下来。这样的平静不需要被证明，它本来就已经很好。',
  ],
  疲惫: [
    '信里的累，我收到了。把鳍收起来也没关系，洋流会托住你。',
    '今天撑着走了很远吧。先不用再向前了，靠在我身边歇一会儿。',
  ],
  低落: [
    '潮水退下去的时候，我替你守着那盏灯。难过不必马上好起来，我会在这里。',
    '读你的信时，我轻轻靠近了一点。那些没说出口的部分，也可以先放在我这里。',
  ],
  烦躁: [
    '心里起浪的时候，先别责怪自己。浪不是你的错，我陪你等它慢慢落下去。',
    '我听见那阵乱糟糟的风了。先不急着理清，把呼吸放慢一点，剩下的待会儿再说。',
  ],
}

const MOOD_CLOSINGS: Record<MoodId, readonly string[]> = {
  开心: [
    '先把今天这点亮光记住吧。等哪天潮水暗下来，再拿出来看看。',
    '今晚睡前，愿意把今天最开心的一件小事再想一遍吗？',
  ],
  平静: [
    '今晚睡前，愿意再听一听海的声音吗？',
    '如果给此刻的平静一个颜色，你会叫它什么？',
  ],
  疲惫: [
    '今晚，愿意给自己留十分钟，什么都不做吗？',
    '要不要先把肩膀放下来，慢慢呼一口气？我在这里等你。',
  ],
  低落: [
    '如果此刻只能做一件很小的事让自己好受一点，你想做什么？',
    '今晚不用一个人撑着。愿意找一个信任的人，说一句「我今天不太好」吗？',
  ],
  烦躁: [
    '要不要试着慢慢呼一口气，再呼一口气？不急，我等你。',
    '如果心里那阵浪可以说话，它最想告诉你什么？',
  ],
}

const GENERAL_BRIDGES: readonly string[] = [
  '不用写得很好，也不用马上想通。有些心事被写下来的时候，重量就已经轻了一点。',
  '不必急着把今天过完。先把这一刻安放好，明天的事，明天再交给明天。',
  '你愿意把这些写下来，已经很勇敢了。剩下的，交给潮水慢慢带走。',
]

const CONTEXT_CUES: readonly { keywords: readonly string[]; line: string }[] = [
  {
    keywords: ['累', '疲惫', '撑不住', '没力气', '喘不过气'],
    line: '如果身体已经发沉，今晚就把没做完的事先放在岸上。',
  },
  {
    keywords: ['加班', '上班', '工作', '领导', '同事', '项目', '客户', '会议'],
    line: '工作之外，你还有一整片海。今天先到这里，也可以。',
  },
  {
    keywords: ['考试', '学习', '作业', '论文', '复习', '成绩', '背书'],
    line: '那些要背的书、要交的卷子，先一件一件放在岸边，不必一次都扛起来。',
  },
  {
    keywords: ['睡不着', '失眠', '熬夜', '深夜'],
    line: '今晚不用急着睡着。听一会儿自己的呼吸，让夜色先替你守夜。',
  },
  {
    keywords: ['难过', '想哭', '哭了', '委屈', '低落'],
    line: '想哭的话，就让它落下来吧。潮水会接住，不用逼自己笑。',
  },
  {
    keywords: ['孤独', '一个人', '没人', '想他', '想她', '想念'],
    line: '一个人的时候，月亮也在很远的地方陪着你。此刻，我也在。',
  },
  {
    keywords: ['分手', '吵架', '失恋', '告别', '绝交'],
    line: '有些告别会在心里留很久。你不必今天就放下，慢慢来。',
  },
  {
    keywords: ['烦', '烦躁', '生气', '焦虑', '紧张', '压力', '崩溃'],
    line: '如果心里还在嗡嗡作响，先把肩膀放下来，喝一口温水。',
  },
  {
    keywords: ['下雨', '雨声', '雨天'],
    line: '雨声很轻，它没有在催任何人赶路，你也不用。',
  },
]

const CRISIS_KEYWORDS = [
  '不想活',
  '自杀',
  '结束生命',
  '活不下去',
  '想死',
  '伤害自己',
  '了结自己',
]

function stableHash(value: string): number {
  let hash = 0
  for (const char of value) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0
  }
  return hash
}

function findContextLine(content: string): string | null {
  let bestScore = 0
  let bestLine: string | null = null

  for (const cue of CONTEXT_CUES) {
    let score = 0
    for (const keyword of cue.keywords) {
      if (content.includes(keyword)) score += 1
    }
    if (score > bestScore) {
      bestScore = score
      bestLine = cue.line
    }
  }

  return bestLine
}

function isCrisisContent(content: string): boolean {
  return CRISIS_KEYWORDS.some((keyword) => content.includes(keyword))
}

function createCrisisReply(mood: MoodId, now: Date): TideReply {
  return {
    id: `tide-${now.getTime().toString(36)}`,
    mood,
    paragraphs: [
      '读到这里，我很在意你现在的安全。你不需要一个人扛着这些。',
      '请现在就去联系一个你信任的人，或者拨打当地的紧急服务、心理援助热线，让一个真实的人陪在你身边。',
      '如果手边有能伤害自己的东西，请先把它放远一点，去一个有人的地方。',
    ],
    closing: '我会一直在这里，但你的安全比任何回信都重要。',
    signature: SIGNATURE,
    createdAt: now.toISOString(),
  }
}

export function createTideReply({ content, mood, now = new Date() }: TideReplyInput): TideReply {
  const letter = content.trim()
  if (isCrisisContent(letter)) return createCrisisReply(mood, now)

  const seed = stableHash(`${mood}:${letter}`)
  const openings = MOOD_OPENINGS[mood]
  const closings = MOOD_CLOSINGS[mood]
  const opening = openings[seed % openings.length]
  const bridge =
    findContextLine(letter) ?? GENERAL_BRIDGES[seed % GENERAL_BRIDGES.length]
  const closing = closings[Math.floor(seed / 7) % closings.length]

  return {
    id: `tide-${now.getTime().toString(36)}`,
    mood,
    paragraphs: [opening, bridge],
    closing,
    signature: SIGNATURE,
    createdAt: now.toISOString(),
  }
}
