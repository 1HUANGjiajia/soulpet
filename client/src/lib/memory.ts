import type { MemoryCandidate, UserMemory } from '../types'
import { clampImportance, isMemoryCategory } from './emotion'

/* ---------------------------------------------------------------------------
 * 基础文本处理
 * ------------------------------------------------------------------------- */

export function createMemoryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `memory-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function normalizeMemoryContent(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/\s+/g, ' ')
    .replace(/^[-–—·•*\d.、)\s]+/, '')
    .replace(/^[「『“"'‘]+|[」』”"'’]+$/g, '')
    .trim()
}

/** 归一化后的比较键：忽略大小写、空白和常见标点。 */
export function memoryKey(value: string): string {
  return value.toLowerCase().replace(/[\s，。,.！!？?、：:；;“”"'‘’（）()…—-]/g, '')
}

/** 字符二元组集合，用于轻量的中文相似度与关键词匹配，不依赖分词库。 */
export function bigrams(value: string): Set<string> {
  const compact = memoryKey(value)
  const set = new Set<string>()
  if (compact.length === 1) set.add(compact)
  for (let index = 0; index < compact.length - 1; index += 1) {
    set.add(compact.slice(index, index + 2))
  }
  return set
}

/** 字符二元组的 Jaccard 相似度（0–1）。 */
export function memorySimilarity(a: string, b: string): number {
  const keyA = memoryKey(a)
  const keyB = memoryKey(b)
  if (!keyA || !keyB) return 0
  if (keyA === keyB) return 1

  const setA = bigrams(a)
  const setB = bigrams(b)
  if (setA.size === 0 || setB.size === 0) return 0

  let common = 0
  for (const token of setA) {
    if (setB.has(token)) common += 1
  }
  return common / (setA.size + setB.size - common)
}

/** 两道内容相似度达到该阈值即视为同一件事，合并而不是新增。 */
export const MEMORY_MERGE_THRESHOLD = 0.72

/* ---------------------------------------------------------------------------
 * 候选记忆清洗（防御服务端或模型返回的不规范数据）
 * ------------------------------------------------------------------------- */

export function sanitizeMemoryCandidates(value: unknown): MemoryCandidate[] {
  if (!Array.isArray(value)) return []
  const candidates: MemoryCandidate[] = []
  const seen = new Set<string>()

  for (const item of value) {
    if (candidates.length >= 5) break
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const record = item as Record<string, unknown>

    const content = normalizeMemoryContent(record.content)
    if (content.length < 4) continue
    if (!isMemoryCategory(record.category)) continue

    const key = memoryKey(content.slice(0, 80))
    if (!key || seen.has(key)) continue
    seen.add(key)

    candidates.push({
      content: content.slice(0, 80),
      category: record.category,
      importance: clampImportance(record.importance),
    })
  }

  return candidates
}

/* ---------------------------------------------------------------------------
 * 合并与去重
 * ------------------------------------------------------------------------- */

export interface MergeMemoriesResult {
  memories: UserMemory[]
  added: number
  merged: number
}

/**
 * 把一次提取的候选记忆合并进现有列表：
 * - 内容相同或高度相似（≥ 0.72）视为同一件事，只更新重要度与 updatedAt，保留原 id 和来源；
 * - 其余作为新记忆，附带来源日记 id；
 * - 纯函数，不读写 localStorage，方便单测。
 */
export function mergeMemoryCandidates(
  existing: readonly UserMemory[],
  sourceEntryId: string,
  candidates: readonly MemoryCandidate[],
  now = new Date(),
  createId: () => string = createMemoryId,
): MergeMemoriesResult {
  const next = existing.map((memory) => ({ ...memory }))
  const stamp = now.toISOString()
  let added = 0
  let merged = 0

  for (const raw of candidates) {
    const content = normalizeMemoryContent(raw.content)
    if (content.length < 4) continue
    if (!isMemoryCategory(raw.category)) continue

    const importance = clampImportance(raw.importance)
    const candidateKey = memoryKey(content)
    if (!candidateKey) continue

    const matchIndex = next.findIndex(
      (memory) =>
        memoryKey(memory.content) === candidateKey ||
        memorySimilarity(memory.content, content) >= MEMORY_MERGE_THRESHOLD,
    )

    if (matchIndex >= 0) {
      const current = next[matchIndex]
      next[matchIndex] = {
        ...current,
        importance: Math.max(current.importance, importance),
        updatedAt: stamp,
      }
      merged += 1
      continue
    }

    next.push({
      id: createId(),
      content: content.slice(0, 80),
      category: raw.category,
      importance,
      sourceEntryId,
      createdAt: stamp,
      updatedAt: stamp,
    })
    added += 1
  }

  return { memories: next, added, merged }
}

/* ---------------------------------------------------------------------------
 * 轻量记忆检索：关键词 / 主题词 / 重要度 / 时间衰减
 * ------------------------------------------------------------------------- */

/** 常见虚词与高频字，不参与“共享字符”打分，避免几乎无关的记忆被误召回。 */
const STOP_CHARS = new Set(
  '的了是我你他她它在有不也就都很还又吧呢啊吗呀哦嗯着过嘛和与及而但所以为被把让给对从到向于之其这那哪什么怎怎样个些点能会要想说觉自今天昨早晚上下前后里外中大小多没已经正才刚更最太非常挺真可个一'.split(
    '',
  ),
)

/** 主题词典：把「考完」「期末」「复习」等同义表达归到同一个主题，无需分词库。 */
const TOPIC_KEYWORDS: Record<string, readonly string[]> = {
  exam: ['考试', '考完', '考了', '考得', '期末', '期中', '复习', '成绩', '挂科', '补考', '考研', '四六级', '雅思', '托福', '测验', '经济学', '试卷'],
  sleep: ['睡', '失眠', '熬夜', '早睡', '午睡', '作息', '梦'],
  work: ['工作', '上班', '加班', '同事', '老板', '领导', '项目', '面试', '实习', '裁员', '离职', '辞职', '业绩'],
  study: ['作业', '论文', '课程', '上课', '老师', '导师', '毕业', '学校', '专业', '学习'],
  relationship: ['朋友', '闺蜜', '兄弟', '室友', '恋人', '对象', '男朋友', '女朋友', '分手', '吵架', '冷战', '暗恋', '喜欢的人'],
  family: ['家人', '爸爸', '妈妈', '父母', '爸妈', '爷爷', '奶奶', '外婆', '外公', '姐姐', '哥哥', '弟弟', '妹妹', '亲戚'],
  health: ['生病', '医院', '感冒', '发烧', '疼', '痛', '不舒服', '吃药', '体检', '身体'],
  pet: ['猫', '狗', '宠物', '橘猫', '小狗', '小猫'],
  food: ['咖啡', '奶茶', '拿铁', '火锅', '甜品', '过敏', '忌口', '素食', '海鲜'],
  money: ['工资', '存钱', '花销', '房租', '贷款', '理财', '兼职'],
  travel: ['旅行', '旅游', '出差', '机票', '酒店', '搬家'],
  hobby: ['吉他', '钢琴', '画画', '跑步', '游泳', '健身', '瑜伽', '读书', '追剧', '电影', '音乐', '游戏', '摄影', '写日记'],
}

export function detectTopics(text: string): Set<string> {
  const topics = new Set<string>()
  if (!text) return topics
  for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
    if (keywords.some((keyword) => text.includes(keyword))) topics.add(topic)
  }
  return topics
}

function meaningfulCjkChars(text: string): Set<string> {
  const chars = new Set<string>()
  for (const char of text) {
    if (!/[\u4e00-\u9fff]/.test(char)) continue
    if (STOP_CHARS.has(char)) continue
    chars.add(char)
  }
  return chars
}

const CATEGORY_WEIGHT: Record<UserMemory['category'], number> = {
  concern: 1,
  ongoing_goal: 1,
  important_event: 0.9,
  relationship: 0.7,
  preference: 0.4,
  personal_fact: 0.3,
}

export interface MemoryScore {
  relevance: number
  importance: number
  recency: number
  total: number
}

const DAY_MS = 24 * 60 * 60 * 1000
/** 记忆的时间半衰期：45 天后权重减半，但不会归零。 */
const RECENCY_HALF_LIFE_DAYS = 45

export function scoreMemory(memory: UserMemory, text: string, now = new Date()): MemoryScore {
  const memoryTopics = detectTopics(memory.content)
  const textTopics = detectTopics(text)
  let topicHits = 0
  for (const topic of memoryTopics) {
    if (textTopics.has(topic)) topicHits += 1
  }

  const memoryBigrams = bigrams(memory.content)
  const textBigrams = bigrams(text)
  let bigramHits = 0
  for (const token of memoryBigrams) {
    if (textBigrams.has(token)) bigramHits += 1
  }

  const memoryChars = meaningfulCjkChars(memory.content)
  const textChars = meaningfulCjkChars(text)
  let charHits = 0
  for (const char of memoryChars) {
    if (textChars.has(char)) charHits += 1
  }

  const relevance = 2.2 * bigramHits + 0.4 * charHits + 3 * topicHits

  const updatedMs = Date.parse(memory.updatedAt || memory.createdAt)
  const ageDays = Number.isFinite(updatedMs)
    ? Math.max(0, (now.getTime() - updatedMs) / DAY_MS)
    : 0
  const recency = 0.5 ** (ageDays / RECENCY_HALF_LIFE_DAYS)
  const importance = memory.importance / 5
  const total = relevance + 0.8 * importance + 1.2 * recency + 0.4 * CATEGORY_WEIGHT[memory.category]

  return { relevance, importance, recency, total }
}

/** 低于该相关性视为「不相关」，宁可不注入也不把无关记忆塞给模型。 */
export const MEMORY_RELEVANCE_THRESHOLD = 0.8
export const MAX_PROMPT_MEMORIES = 5

/**
 * 为当前日记挑选少量相关历史记忆：
 * 只看相关性达标的记忆，按总分（相关性 + 重要度 + 时间衰减 + 类别）排序，最多返回 5 条。
 */
export function selectRelevantMemories(
  memories: readonly UserMemory[],
  text: string,
  now = new Date(),
  limit = MAX_PROMPT_MEMORIES,
): UserMemory[] {
  const capped = Math.min(Math.max(limit, 1), MAX_PROMPT_MEMORIES)
  return memories
    .map((memory) => ({ memory, score: scoreMemory(memory, text, now) }))
    .filter((item) => item.score.relevance >= MEMORY_RELEVANCE_THRESHOLD)
    .sort((a, b) => {
      if (b.score.total !== a.score.total) return b.score.total - a.score.total
      return b.memory.updatedAt.localeCompare(a.memory.updatedAt)
    })
    .slice(0, capped)
    .map((item) => item.memory)
}

/** 发给回信接口的精简记忆上下文（不带 id / 来源日记）。 */
export function toMemoryPromptContext(memories: readonly UserMemory[]) {
  return memories.slice(0, MAX_PROMPT_MEMORIES).map((memory) => ({
    content: memory.content,
    category: memory.category,
    importance: memory.importance,
    createdAt: memory.createdAt,
  }))
}
