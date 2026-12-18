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

export interface PetBehavior {
  action: PetAction
  mood: MoodId
  message: string
  updatedAt: string
  sourceEntryId?: string
}

/* ---------------------------------------------------------------------------
 * 本地存储元信息（结构版本与迁移）
 * ------------------------------------------------------------------------- */

export type UnlockId = 'bubbles' | 'near' | 'leap' | 'orbit' | 'bottle'

export interface SoulpetMeta {
  schemaVersion: number
  /** 已经看过升级动画的最高等级，避免每次打开都重复弹层。 */
  lastSeenLevel: number
  /** 已经播放过「第一次学会」动效的陪伴动作，避免每次打开都重播。 */
  celebratedUnlocks: UnlockId[]
  createdAt: string
  updatedAt: string
}
