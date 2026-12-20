export type MoodId = '开心' | '平静' | '疲惫' | '低落' | '烦躁'

export interface DiaryEntry {
  id: string
  content: string
  mood: MoodId | null
  date: string
}

export interface DiaryDraft {
  content: string
  updatedAt: string
}

export interface CompanionEcho {
  reply: string
  model: string
  createdAt: string
  /** 生成这封回信时实际引用的记忆 id，便于回看与追溯。 */
  usedMemoryIds?: string[]
}

export interface TideDay {
  key: string
  weekday: string
  dateLabel: string
  isToday: boolean
  mood: MoodId | null
  hasEntry: boolean
}

export interface GrowthSummary {
  entriesCount: number
  moodDays: number
  streak: number
  totalXp: number
  level: number
  stageName: string
  stageNote: string
  xpInLevel: number
  xpPerLevel: number
  progress: number
  nextStageName: string | null
  xpToNextLevel: number
  week: TideDay[]
}

export type CompanionConnection =
  | 'checking'
  | 'ready'
  | 'unconfigured'
  | 'unreachable'

/* ---------------------------------------------------------------------------
 * AI 情绪理解
 * ------------------------------------------------------------------------- */

export type EmotionLabel =
  | '开心'
  | '平静'
  | '满足'
  | '期待'
  | '焦虑'
  | '担忧'
  | '疲惫'
  | '低落'
  | '难过'
  | '烦躁'
  | '愤怒'
  | '孤独'
  | '迷茫'
  | '愧疚'
  | '其他'

export type CompanionshipNeed = '倾听' | '陪伴' | '安慰' | '鼓励' | '建议' | '空间'

export type PetAction =
  | '开心游动'
  | '靠近陪伴'
  | '安静陪伴'
  | '温柔回应'
  | '活泼互动'
  | '星光安抚'

export type ResponseStyle = '温柔安静' | '温暖陪伴' | '轻松活泼' | '平稳克制' | '简短有力'

export interface EmotionAnalysis {
  primaryEmotion: EmotionLabel
  secondaryEmotions: EmotionLabel[]
  /** 1–5 的整数。 */
  emotionIntensity: number
  /** 模型从日记中提取的原因；日记没有写明时为空字符串。 */
  emotionReason: string
  companionshipNeed: CompanionshipNeed
  suggestedAction: PetAction
  responseStyle: ResponseStyle
}

export type MemoryExtractionStatus = 'pending' | 'done' | 'failed'

export interface MemoryExtractionState {
  status: MemoryExtractionStatus
  extractedAt?: string
  /** 这一次提取最终新增或合并进漂流瓶的条数。 */
  count?: number
  message?: string
}

export interface EmotionAnalysisRecord extends EmotionAnalysis {
  model: string
  analyzedAt: string
  memoryExtraction: MemoryExtractionState
}

/* ---------------------------------------------------------------------------
 * 长期记忆
 * ------------------------------------------------------------------------- */

export type MemoryCategory =
  | 'important_event'
  | 'preference'
  | 'ongoing_goal'
  | 'relationship'
  | 'concern'
  | 'personal_fact'

export interface MemoryCandidate {
  content: string
  category: MemoryCategory
  /** 1–5 的整数。 */
  importance: number
}

export interface UserMemory extends MemoryCandidate {
  id: string
  /** 记忆来源的日记 id，便于追溯与联动删除。 */
  sourceEntryId: string
  createdAt: string
  updatedAt: string
}

/* ---------------------------------------------------------------------------
 * 宠物行为
 * ------------------------------------------------------------------------- */

/** 与 AI 情绪解读绑定的「行为记录」，用于回看最近一次解读带来的动作与低语。 */
export interface PetBehaviorRecord {
  action: PetAction
  mood: MoodId
  message: string
  updatedAt: string
  sourceEntryId?: string
}

/** 统一的宠物行为状态。首页、回信面板与宠物空间共用这一套状态。 */
export type PetBehavior =
  | 'idle'
  | 'happy'
  | 'excited'
  | 'comfort'
  | 'sleepy'
  | 'playing'
  | 'petted'
  | 'talking'
  | 'resting'

export type PetInteractionKind = 'petting' | 'bubble' | 'rest' | 'chat' | 'diary' | 'mood'

export type PetPhraseSource = PetInteractionKind | 'analysis' | 'greeting' | 'rest'

export interface PetInteractionCounts {
  petting: number
  bubble: number
  rest: number
  chat: number
  diary: number
  mood: number
}

export interface PetDailyCounters extends PetInteractionCounts {
  /** 本地日期 YYYY-MM-DD；跨天后计数会从 0 重新开始。 */
  date: string
}

export interface PetInteractionRecord {
  id: string
  kind: PetInteractionKind
  at: string
  /** 这次互动带来的亲密度增量；被防刷规则的冷却拦下时为 0。 */
  gain: number
  /** 日记等具有来源的互动会记录来源 id，删除来源时可以一并清理。 */
  sourceId?: string
}

export interface PetRecentEmotion {
  entryId: string
  primaryEmotion: EmotionLabel
  emotionIntensity: number
  companionshipNeed: CompanionshipNeed
  behavior: PetBehavior
  analyzedAt: string
}

export interface PetChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  createdAt: string
  /** 棉花糖回复后建议采用的宠物行为，仅 assistant 消息有值。 */
  behavior?: PetBehavior
}

/**
 * 持久化的宠物状态（schema v1）。
 * 临时动画本身不落盘，只保留「回到哪里」（baseBehavior / resting）与真实互动统计。
 */
export interface PetCompanionState {
  schemaVersion: number
  currentMood: MoodId
  baseBehavior: PetBehavior
  resting: boolean
  restStartedAt: string | null
  restRewardClaimed: boolean
  energy: number
  intimacy: number
  growthLevel: number
  interactions: PetInteractionCounts
  daily: PetDailyCounters
  history: PetInteractionRecord[]
  recentEmotion: PetRecentEmotion | null
  unlockedBehaviors: PetBehavior[]
  lastPhrase: string
  lastPhraseAt: string
  lastPhraseSource: PetPhraseSource | null
  lastPhraseEntryId: string | null
  lastGreetingId: string | null
  lastGreetedAt: string | null
  chat: PetChatMessage[]
  lastEnergyUpdateAt: string
  createdAt: string
  updatedAt: string
}

/* ---------------------------------------------------------------------------
 * 本地存储元信息（结构版本与迁移）
 * ------------------------------------------------------------------------- */

export type UnlockId = 'bubbles' | 'near' | 'leap' | 'orbit' | 'bottle'

/* ---------------------------------------------------------------------------
 * 每日一句
 * ------------------------------------------------------------------------- */

export type DailyQuoteType = '名人名言' | '文学摘录' | '棉花糖寄语'

export type DailyQuoteTheme =
  | '情绪疗愈与自我接纳'
  | '勇气与成长'
  | '生活感悟'
  | '爱与陪伴'
  | '希望与未来'
  | '独立思考与人生哲理'

export interface DailyQuote {
  /** 稳定 id，用于收藏去重与单元测试定位。 */
  id: string
  text: string
  author: string
  /** 作品或篇目；翻译作品注明译者或「编者译」。 */
  source: string
  type: DailyQuoteType
  theme: DailyQuoteTheme
}

/** 收藏时连同正文、作者与出处一起保存在本机，内容库后续调整也不会弄丢已收下的句子。 */
export interface QuoteFavorite extends DailyQuote {
  savedAt: string
  /** 收藏当天的本地日期 YYYY-MM-DD。 */
  savedDate: string
}

export interface SoulpetMeta {
  schemaVersion: number
  /** 已经看过升级动画的最高等级，避免每次打开都重复弹层。 */
  lastSeenLevel: number
  /** 已经播放过「第一次学会」动效的陪伴动作，避免每次打开都重播。 */
  celebratedUnlocks: UnlockId[]
  createdAt: string
  updatedAt: string
}
