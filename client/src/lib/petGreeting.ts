import type { MoodId, PetRecentEmotion, UserMemory } from '../types'

export interface PetGreeting {
  id: string
  text: string
  basedOnMemoryId?: string
}

export interface PetGreetingContext {
  now?: Date
  currentMood: MoodId
  resting: boolean
  recentEmotion?: PetRecentEmotion | null
  memories?: readonly UserMemory[]
  lastGreetingId?: string | null
}

const MOOD_GREETINGS: Record<MoodId, readonly { id: string; text: string }[]> = {
  开心: [
    { id: 'mood-happy-play', text: '你来啦！今天想和我玩泡泡，还是先一起看看星星？' },
    { id: 'mood-happy-stars', text: '今天的海面亮亮的。你来了，我想和你多游一圈。' },
  ],
  平静: [
    { id: 'mood-calm-stars', text: '今天也想和你一起看看星星。' },
    { id: 'mood-calm-quiet', text: '海面很平。你来了，我就这样陪你浮一会儿。' },
  ],
  疲惫: [
    { id: 'mood-tired-rest', text: '你来了。今天不用硬撑，我陪你慢慢浮一会儿。' },
    { id: 'mood-tired-soft', text: '累的话，就先在这里坐一会儿吧。灯不急着亮。' },
  ],
  低落: [
    { id: 'mood-low-quiet', text: '你来了。今天想说话，还是先安静待一会儿？' },
    { id: 'mood-low-company', text: '不想说话也没关系，我陪着你。' },
  ],
  烦躁: [
    { id: 'mood-restless-breath', text: '你来了。先在这里靠一会儿吧，潮水会慢下来。' },
    { id: 'mood-restless-still', text: '心里浪大的时候，先别急着做什么。我陪你等它平一点。' },
  ],
}

const UNIVERSAL_GREETINGS: readonly { id: string; text: string }[] = [
  { id: 'any-play', text: '我们今天要不要一起玩泡泡？' },
  { id: 'any-stars', text: '你来啦。今天想和我玩什么？' },
  { id: 'any-quiet', text: '不想说话也没关系，我陪着你。' },
  { id: 'any-curious', text: '你来了。今天的你，心里是什么颜色的？' },
]

const MEMORY_GREETING_TEMPLATES: Record<string, (snippet: string) => string> = {
  concern: (snippet) => `上次你说过的「${snippet}」，我一直记着。今天它有没有轻一点？`,
  ongoing_goal: (snippet) => `你之前提到的「${snippet}」，我还记着。今天想不想和我说说进展？`,
  important_event: (snippet) => `你之前说过的「${snippet}」，我替你记着。今天还顺利吗？`,
  relationship: (snippet) => `你之前提到的「${snippet}」，我还记得。今天想起来的时候，心里是什么感觉？`,
}

function memorySnippet(content: string): string {
  return content
    .replace(/^你(最近|之前|一直)?(在|有|说|喜欢|害怕|担心|正在)?/, '')
    .replace(/[。！!？?；;，,]+$/g, '')
    .trim()
    .slice(0, 24)
}

function pickMemoryGreeting(memories: readonly UserMemory[]): PetGreeting | null {
  const candidates = [...memories]
    .filter(
      (memory) =>
        memory.importance >= 4 &&
        Object.prototype.hasOwnProperty.call(MEMORY_GREETING_TEMPLATES, memory.category),
    )
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  const memory = candidates[0]
  if (!memory) return null
  const snippet = memorySnippet(memory.content)
  if (snippet.length < 4) return null
  return {
    id: `memory-${memory.id}`,
    text: MEMORY_GREETING_TEMPLATES[memory.category](snippet),
    basedOnMemoryId: memory.id,
  }
}

/**
 * 挑选进入小岛时的一句主动问候：
 * - 只从最近一次手动心情、最近的高重要度记忆与通用句里挑一句；
 * - 避开上一次的 id，确保连续两次进入不会说一模一样的话；
 * - 不使用随机数，方便测试；用进入时间（分钟）与排除逻辑轮换。
 */
export function pickPetGreeting(context: PetGreetingContext): PetGreeting | null {
  if (context.resting) return null
  const now = context.now ?? new Date()
  const moodItems = MOOD_GREETINGS[context.currentMood] ?? MOOD_GREETINGS['平静']
  const memoryGreeting = pickMemoryGreeting(context.memories ?? [])
  const candidates: PetGreeting[] = [
    ...moodItems,
    ...(memoryGreeting ? [memoryGreeting] : []),
    ...UNIVERSAL_GREETINGS,
  ]
  if (candidates.length === 0) return null
  const seed = Math.floor(now.getTime() / 60_000)
  let index = Math.abs(seed) % candidates.length
  if (candidates.length > 1 && candidates[index].id === context.lastGreetingId) {
    index = (index + 1) % candidates.length
  }
  return candidates[index]
}
