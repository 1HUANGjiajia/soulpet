import type { EmotionAnalysis, MoodId, PetAction, PetBehaviorRecord } from '../types'
import { isPetAction } from './emotion'

export type PetMotion = 'swim' | 'near' | 'quiet' | 'gentle' | 'playful' | 'soothe'

export interface PetBehaviorMeta {
  action: PetAction
  mood: MoodId
  motion: PetMotion
  en: string
  message: string
}

/**
 * 棉花糖的行为映射：由 AI 情绪解读里的 suggestedAction 决定动作，
 * 每种动作只对应一套固定的情绪光和文案，不使用随机数伪造反应。
 */
export const PET_BEHAVIOR_META: Record<PetAction, PetBehaviorMeta> = {
  开心游动: {
    action: '开心游动',
    mood: '开心',
    motion: 'swim',
    en: 'drifting with you',
    message: '你开心的时候，海面也跟着亮了一点。我在旁边陪你游一会儿。',
  },
  靠近陪伴: {
    action: '靠近陪伴',
    mood: '低落',
    motion: 'near',
    en: 'closer than before',
    message: '不用一个人扛着。我把鳍收小一点，靠过来陪你待着。',
  },
  安静陪伴: {
    action: '安静陪伴',
    mood: '疲惫',
    motion: 'quiet',
    en: 'keeping watch',
    message: '累了就少说一点。我安静地守在这儿，不催你。',
  },
  温柔回应: {
    action: '温柔回应',
    mood: '平静',
    motion: 'gentle',
    en: 'a soft echo',
    message: '那些悬着的心事，我听见了。先慢慢呼一口气，我陪你一件一件放着。',
  },
  活泼互动: {
    action: '活泼互动',
    mood: '开心',
    motion: 'playful',
    en: 'a little leap',
    message: '今天的你轻快了一点，我也跟着想在海面上翻个小身。',
  },
  星光安抚: {
    action: '星光安抚',
    mood: '平静',
    motion: 'soothe',
    en: 'starlight hush',
    message: '心里浪有点大的时候，先别急着做什么。看看我背上的星，跟着呼吸慢一点。',
  },
}

export function getPetBehaviorMeta(action: PetAction): PetBehaviorMeta {
  return PET_BEHAVIOR_META[action]
}

export function derivePetBehavior(
  analysis: Pick<EmotionAnalysis, 'suggestedAction'>,
  sourceEntryId?: string,
  now = new Date(),
): PetBehaviorRecord {
  const meta = PET_BEHAVIOR_META[analysis.suggestedAction]
  return {
    action: meta.action,
    mood: meta.mood,
    message: meta.message,
    updatedAt: now.toISOString(),
    ...(sourceEntryId ? { sourceEntryId } : {}),
  }
}

/** 校验本地存储或外部输入里的宠物状态，非法数据一律丢弃回退到默认状态。 */
export function parsePetBehavior(value: unknown): PetBehaviorRecord | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const record = value as Record<string, unknown>

  if (!isPetAction(record.action)) return null

  const meta = PET_BEHAVIOR_META[record.action]
  const mood = ['开心', '平静', '疲惫', '低落', '烦躁'].includes(String(record.mood))
    ? (record.mood as MoodId)
    : meta.mood

  const message =
    typeof record.message === 'string' && record.message.trim().length > 0
      ? record.message.trim().slice(0, 160)
      : meta.message

  const updatedAt =
    typeof record.updatedAt === 'string' && record.updatedAt
      ? record.updatedAt
      : new Date().toISOString()

  return {
    action: record.action,
    mood,
    message,
    updatedAt,
    ...(typeof record.sourceEntryId === 'string' && record.sourceEntryId
      ? { sourceEntryId: record.sourceEntryId }
      : {}),
  }
}
