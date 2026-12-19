import type { CompanionEcho, DiaryEntry, EmotionAnalysisRecord, UnlockId, UserMemory } from '../types'

export type { UnlockId } from '../types'

/** 陪伴动作的固定顺序与合法 id，写入存储前以此校验。 */
export const UNLOCK_IDS: readonly UnlockId[] = ['bubbles', 'near', 'leap', 'orbit', 'bottle']

export function isUnlockId(value: unknown): value is UnlockId {
  return typeof value === 'string' && (UNLOCK_IDS as readonly string[]).includes(value)
}

export interface CompanionUnlock {
  id: UnlockId
  name: string
  en: string
  note: string
  requiredInteractions: number
}

/**
 * 陪伴动作不是靠签到或消费解锁，而是随着真实互动自然变多：
 * 互动次数 = 写下的信 + 收到的回信 + 被记住的事。
 */
export const COMPANION_UNLOCKS: readonly CompanionUnlock[] = [
  {
    id: 'bubbles',
    name: '吐泡泡',
    en: 'tiny bubbles',
    note: '每次靠近时，先吐一串小泡泡打个招呼。',
    requiredInteractions: 0,
  },
  {
    id: 'near',
    name: '贴近',
    en: 'stay close',
    note: '在你需要的时候，把鳍收小一点靠过来。',
    requiredInteractions: 1,
  },
  {
    id: 'leap',
    name: '月光跃潮',
    en: 'moonlit leap',
    note: '你开心的时候，翻起一小朵带月光的浪。',
    requiredInteractions: 3,
  },
  {
    id: 'orbit',
    name: '星轨环绕',
    en: 'star orbit',
    note: '安静陪你时，背上的星会慢慢绕一圈。',
    requiredInteractions: 6,
  },
  {
    id: 'bottle',
    name: '漂流瓶信使',
    en: 'bottle keeper',
    note: '把你认真说过的事，收进岛上的漂流瓶。',
    requiredInteractions: 10,
  },
]

export interface UnlockState extends CompanionUnlock {
  unlocked: boolean
  /** 距离解锁还差多少次互动。 */
  missing: number
}

export function countInteractions(input: {
  entries: readonly DiaryEntry[]
  echoes: Readonly<Record<string, CompanionEcho>>
  memories: readonly UserMemory[]
}): number {
  return input.entries.length + Object.keys(input.echoes).length + input.memories.length
}

export function buildCompanionUnlocks(interactions: number): UnlockState[] {
  const safe = Math.max(0, Math.floor(interactions) || 0)
  return COMPANION_UNLOCKS.map((unlock) => ({
    ...unlock,
    unlocked: safe >= unlock.requiredInteractions,
    missing: Math.max(0, unlock.requiredInteractions - safe),
  }))
}

export type MilestoneIcon = 'letter' | 'reading' | 'memory' | 'echo' | 'constellation'

export interface SharedMilestone {
  id: string
  title: string
  note: string
  achieved: boolean
  achievedAt?: string
  icon: MilestoneIcon
}

function sortedDates(dates: readonly string[]): string[] {
  return dates
    .filter((date) => Number.isFinite(Date.parse(date)))
    .sort((a, b) => Date.parse(a) - Date.parse(b))
}

/**
 * 「共同经历」：只从真实的本地记录推导里程碑，不保存额外积分，也不惩罚中断。
 */
export function buildSharedMilestones(input: {
  entries: readonly DiaryEntry[]
  echoes: Readonly<Record<string, CompanionEcho>>
  analyses: Readonly<Record<string, EmotionAnalysisRecord>>
  memories: readonly UserMemory[]
}): SharedMilestone[] {
  const entryDates = sortedDates(input.entries.map((entry) => entry.date))
  const analysisDates = sortedDates(
    Object.values(input.analyses).map((record) => record.analyzedAt),
  )
  const echoDates = sortedDates(Object.values(input.echoes).map((echo) => echo.createdAt))
  const memoryDates = sortedDates(input.memories.map((memory) => memory.createdAt))

  const milestone = (
    id: string,
    title: string,
    note: string,
    icon: MilestoneIcon,
    achievedAt: string | undefined,
  ): SharedMilestone => ({
    id,
    title,
    note,
    icon,
    achieved: achievedAt !== undefined,
    ...(achievedAt ? { achievedAt } : {}),
  })

  return [
    milestone('first-letter', '第一封信', '你把今天轻轻放进了潮汐。', 'letter', entryDates[0]),
    milestone(
      'first-reading',
      '第一次被读懂',
      '棉花糖第一次读懂了字里行间的情绪。',
      'reading',
      analysisDates[0],
    ),
    milestone(
      'first-memory',
      '第一个漂流瓶',
      '一件值得记住的事，被收进了岛上的漂流瓶。',
      'memory',
      memoryDates[0],
    ),
    milestone(
      'first-echo',
      '第一封回信',
      '月光把棉花糖的回信带回了岸边。',
      'echo',
      echoDates[0],
    ),
    milestone(
      'five-letters',
      '五封信之后',
      '五个日子被好好收着，岛上的灯越来越稳。',
      'constellation',
      entryDates.length >= 5 ? entryDates[4] : undefined,
    ),
    milestone(
      'ten-memories',
      '十件小事',
      '十件小事住进了记忆收藏，随时可以回去看看。',
      'memory',
      memoryDates.length >= 10 ? memoryDates[9] : undefined,
    ),
  ]
}
