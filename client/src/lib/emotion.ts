import type {
  CompanionshipNeed,
  EmotionAnalysis,
  EmotionLabel,
  MemoryCategory,
  PetAction,
  ResponseStyle,
} from '../types'

export const EMOTION_LABELS: readonly EmotionLabel[] = [
  '开心',
  '平静',
  '满足',
  '期待',
  '焦虑',
  '担忧',
  '疲惫',
  '低落',
  '难过',
  '烦躁',
  '愤怒',
  '孤独',
  '迷茫',
  '愧疚',
  '其他',
]

export const COMPANIONSHIP_NEEDS: readonly CompanionshipNeed[] = [
  '倾听',
  '陪伴',
  '安慰',
  '鼓励',
  '建议',
  '空间',
]

export const PET_ACTIONS: readonly PetAction[] = [
  '开心游动',
  '靠近陪伴',
  '安静陪伴',
  '温柔回应',
  '活泼互动',
  '星光安抚',
]

export const RESPONSE_STYLES: readonly ResponseStyle[] = [
  '温柔安静',
  '温暖陪伴',
  '轻松活泼',
  '平稳克制',
  '简短有力',
]

export const MEMORY_CATEGORIES: readonly MemoryCategory[] = [
  'important_event',
  'preference',
  'ongoing_goal',
  'relationship',
  'concern',
  'personal_fact',
]

export interface MemoryCategoryMeta {
  id: MemoryCategory
  label: string
  en: string
}

export const MEMORY_CATEGORY_META: Record<MemoryCategory, MemoryCategoryMeta> = {
  important_event: { id: 'important_event', label: '重要经历', en: 'milestone' },
  preference: { id: 'preference', label: '偏好', en: 'preference' },
  ongoing_goal: { id: 'ongoing_goal', label: '长期目标', en: 'goal' },
  relationship: { id: 'relationship', label: '重要关系', en: 'bond' },
  concern: { id: 'concern', label: '持续困扰', en: 'concern' },
  personal_fact: { id: 'personal_fact', label: '个人事实', en: 'fact' },
}

export const MEMORY_CATEGORY_LIST: readonly MemoryCategoryMeta[] = MEMORY_CATEGORIES.map(
  (id) => MEMORY_CATEGORY_META[id],
)

export interface CompanionshipNeedMeta {
  id: CompanionshipNeed
  hint: string
}

export const COMPANIONSHIP_NEED_META: Record<CompanionshipNeed, CompanionshipNeedMeta> = {
  倾听: { id: '倾听', hint: '先被认真听见，不急着给答案。' },
  陪伴: { id: '陪伴', hint: '有人在旁边待着就好。' },
  安慰: { id: '安慰', hint: '需要一点温柔的安抚。' },
  鼓励: { id: '鼓励', hint: '需要一点被相信的力量。' },
  建议: { id: '建议', hint: '愿意听一个很轻、做得到的小建议。' },
  空间: { id: '空间', hint: '暂时不想说话，只想安静待一会儿。' },
}

export function isEmotionLabel(value: unknown): value is EmotionLabel {
  return typeof value === 'string' && (EMOTION_LABELS as readonly string[]).includes(value)
}

export function isCompanionshipNeed(value: unknown): value is CompanionshipNeed {
  return typeof value === 'string' && (COMPANIONSHIP_NEEDS as readonly string[]).includes(value)
}

export function isPetAction(value: unknown): value is PetAction {
  return typeof value === 'string' && (PET_ACTIONS as readonly string[]).includes(value)
}

export function isResponseStyle(value: unknown): value is ResponseStyle {
  return typeof value === 'string' && (RESPONSE_STYLES as readonly string[]).includes(value)
}

export function isMemoryCategory(value: unknown): value is MemoryCategory {
  return typeof value === 'string' && (MEMORY_CATEGORIES as readonly string[]).includes(value)
}

export function clampImportance(value: unknown, fallback = 3): number {
  const numeric = typeof value === 'number' ? value : Number.parseFloat(String(value ?? ''))
  if (!Number.isFinite(numeric)) return fallback
  return Math.min(5, Math.max(1, Math.round(numeric)))
}

/**
 * 严格校验服务端返回的情绪解读；格式不完整就返回 null，由调用方展示可重试的错误，
 * 绝不把半截数据渲染进页面。
 */
export function parseEmotionAnalysis(value: unknown): EmotionAnalysis | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const record = value as Record<string, unknown>

  if (!isEmotionLabel(record.primaryEmotion)) return null
  if (!isCompanionshipNeed(record.companionshipNeed)) return null
  if (!isPetAction(record.suggestedAction)) return null
  if (!isResponseStyle(record.responseStyle)) return null
  if (typeof record.emotionIntensity !== 'number') return null
  if (!Number.isInteger(record.emotionIntensity) || record.emotionIntensity < 1 || record.emotionIntensity > 5) {
    return null
  }
  if (typeof record.emotionReason !== 'string' || record.emotionReason.length > 120) return null
  if (!Array.isArray(record.secondaryEmotions) || record.secondaryEmotions.length > 3) return null
  if (!record.secondaryEmotions.every(isEmotionLabel)) return null

  const secondaryEmotions = record.secondaryEmotions.filter(
    (label) => label !== record.primaryEmotion,
  )

  return {
    primaryEmotion: record.primaryEmotion,
    secondaryEmotions,
    emotionIntensity: record.emotionIntensity,
    emotionReason: record.emotionReason,
    companionshipNeed: record.companionshipNeed,
    suggestedAction: record.suggestedAction,
    responseStyle: record.responseStyle,
  }
}

/** 兴趣强度的说明文案，用于情绪解读卡片的无障碍标签与提示。 */
export function intensityLabel(intensity: number): string {
  if (intensity <= 1) return '很轻'
  if (intensity === 2) return '偏轻'
  if (intensity === 3) return '适中'
  if (intensity === 4) return '偏强'
  return '很强烈'
}
