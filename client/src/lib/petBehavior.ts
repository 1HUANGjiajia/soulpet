import type { EmotionAnalysis, MoodId, PetAction, PetBehavior } from '../types'
import { PET_BEHAVIOR_META } from './pet'

/**
 * 统一的宠物行为定义。
 *
 * - 动作的展示文案、默认低语与优先级都集中在这里；
 * - 情绪映射、AI 结果解析与互动触发都只产生 PetBehavior，不在组件里散落判断；
 * - 具体动画由 PetCharacter 根据 data-behavior 呈现，逻辑与动画分离。
 */
export const PET_BEHAVIORS: readonly PetBehavior[] = [
  'idle',
  'happy',
  'excited',
  'comfort',
  'sleepy',
  'playing',
  'petted',
  'talking',
  'resting',
]

export type PetBehaviorSource =
  | 'restore'
  | 'mood'
  | 'diary'
  | 'analysis'
  | 'interaction'
  | 'chat'
  | 'rest'
  | 'idle'

export interface PetBehaviorStateMeta {
  behavior: PetBehavior
  /** 首页状态条、宠物空间里展示的中文动作名。 */
  label: string
  en: string
  mood: MoodId
  /** 状态自身的优先级。用户互动 = 80，AI 分析 = 65，休息 = 25。 */
  priority: number
  /** 作为临时动作触发时的默认持续时间；null 表示常驻。 */
  temporaryMs: number | null
  /** 成长到这一级后解锁；1 表示从一开始就会。 */
  unlockLevel: number
  message: string
  phrases: readonly string[]
}

export const PET_STATE_META: Record<PetBehavior, PetBehaviorStateMeta> = {
  idle: {
    behavior: 'idle',
    label: '安静浮游',
    en: 'quiet drift',
    mood: '平静',
    priority: 0,
    temporaryMs: null,
    unlockLevel: 1,
    message: '海面很平，我陪你慢慢浮一会儿。',
    phrases: [
      '海面很平，我陪你慢慢浮一会儿。',
      '今天还没落笔也没关系。我先替你守着这片海。',
      '我在月潮上慢慢游着，你什么时候来都可以。',
    ],
  },
  happy: {
    behavior: 'happy',
    label: '开心游动',
    en: 'drifting with you',
    mood: '开心',
    priority: 40,
    temporaryMs: 5200,
    unlockLevel: 1,
    message: PET_BEHAVIOR_META.开心游动.message,
    phrases: [
      PET_BEHAVIOR_META.开心游动.message,
      PET_BEHAVIOR_META.活泼互动.message,
      '今天的你轻快了一点，我也跟着想在海面上多游一圈。',
    ],
  },
  excited: {
    behavior: 'excited',
    label: '兴奋跃起',
    en: 'moonlit leap',
    mood: '开心',
    priority: 60,
    temporaryMs: 3200,
    unlockLevel: 2,
    message: PET_BEHAVIOR_META.活泼互动.message,
    phrases: [
      PET_BEHAVIOR_META.活泼互动.message,
      '让我跃起来，把今天的开心翻成一朵带月光的浪。',
      '转个圈——今天的海面好像也在跟着亮。',
    ],
  },
  comfort: {
    behavior: 'comfort',
    label: '靠近陪伴',
    en: 'closer than before',
    mood: '低落',
    priority: 35,
    temporaryMs: 7000,
    unlockLevel: 1,
    message: PET_BEHAVIOR_META.靠近陪伴.message,
    phrases: [
      PET_BEHAVIOR_META.靠近陪伴.message,
      PET_BEHAVIOR_META.温柔回应.message,
      '我在这儿。你不用说很多，我也可以安静听。',
    ],
  },
  sleepy: {
    behavior: 'sleepy',
    label: '安静打盹',
    en: 'keeping watch',
    mood: '疲惫',
    priority: 30,
    temporaryMs: 8000,
    unlockLevel: 1,
    message: PET_BEHAVIOR_META.安静陪伴.message,
    phrases: [
      PET_BEHAVIOR_META.安静陪伴.message,
      '把眼睛闭上也没关系，我替你守着灯。',
      '累了就慢一点。潮水不会催你。',
    ],
  },
  playing: {
    behavior: 'playing',
    label: '追泡泡',
    en: 'bubble chase',
    mood: '开心',
    priority: 50,
    temporaryMs: 3600,
    unlockLevel: 1,
    message: '泡泡在那边！等我追过去——',
    phrases: [
      '泡泡在那边！等我追过去——',
      '顶一下，再顶一下，它飞得更高了。',
      '抓到啦。你要不要再吹一个？',
    ],
  },
  petted: {
    behavior: 'petted',
    label: '被摸摸',
    en: 'a warm hand',
    mood: '平静',
    priority: 80,
    temporaryMs: 2400,
    unlockLevel: 1,
    message: '唔，你的手好暖。',
    phrases: [
      '唔，你的手好暖。',
      '再摸一下，我就靠过来一点。',
      '背上的星好像被你摸亮了。',
      '我有一点点想躲，可是我更喜欢你靠近。',
    ],
  },
  talking: {
    behavior: 'talking',
    label: '听你说话',
    en: 'listening close',
    mood: '平静',
    priority: 70,
    temporaryMs: 15000,
    unlockLevel: 1,
    message: '我在听，你慢慢说。',
    phrases: [
      '我在听，你慢慢说。',
      '你说的时候，我会认真看着你。',
      '嗯，我听见了。',
    ],
  },
  resting: {
    behavior: 'resting',
    label: '陪你休息',
    en: 'resting together',
    mood: '平静',
    priority: 25,
    temporaryMs: null,
    unlockLevel: 1,
    message: '把灯调暗一点吧，我陪你躺一会儿。',
    phrases: [
      '把灯调暗一点吧，我陪你躺一会儿。',
      '呼吸慢下来，潮水也会跟着慢。',
      '不用说话，我就在这儿。',
    ],
  },
}

export const PERSISTENT_BEHAVIORS: readonly PetBehavior[] = ['idle', 'happy', 'comfort', 'sleepy']

export function isPetBehavior(value: unknown): value is PetBehavior {
  return typeof value === 'string' && (PET_BEHAVIORS as readonly string[]).includes(value)
}

export function isPersistentBehavior(value: PetBehavior): boolean {
  return PERSISTENT_BEHAVIORS.includes(value)
}

/** 把任意行为归一到一个可以常驻的底态。临时动作不会成为「回到哪里」。 */
export function normalizeBaseBehavior(value: PetBehavior): PetBehavior {
  if (value === 'excited' || value === 'playing') return 'happy'
  if (isPersistentBehavior(value)) return value
  return 'idle'
}

export function getBehaviorPriority(value: PetBehavior): number {
  return PET_STATE_META[value].priority
}

/** 某一成长等级已经解锁的行为。解锁只增不减，不因断签或休息扣回。 */
export function buildPetBehaviorUnlocks(level: number): {
  behavior: PetBehavior
  label: string
  en: string
  unlockLevel: number
  unlocked: boolean
  message: string
}[] {
  const safeLevel = Math.max(1, Math.floor(level) || 1)
  return PET_BEHAVIORS.filter((behavior) => behavior !== 'resting').map((behavior) => {
    const meta = PET_STATE_META[behavior]
    return {
      behavior,
      label: meta.label,
      en: meta.en,
      unlockLevel: meta.unlockLevel,
      unlocked: safeLevel >= meta.unlockLevel,
      message: meta.message,
    }
  })
}

/**
 * 还没解锁的动作降级到最接近的已解锁动作。
 * 目前只有「兴奋跃起」需要成长到 Lv.2；日记与休息等核心情绪反应不受等级限制。
 */
export function resolveUnlockedBehavior(behavior: PetBehavior, level: number): PetBehavior {
  const safeLevel = Math.max(1, Math.floor(level) || 1)
  if (behavior === 'excited' && safeLevel < PET_STATE_META.excited.unlockLevel) {
    return 'happy'
  }
  return behavior
}

export function unlockedBehaviorList(level: number): PetBehavior[] {
  return buildPetBehaviorUnlocks(level)
    .filter((item) => item.unlocked)
    .map((item) => item.behavior)
}

/** 用持久化的已解锁列表做降级，保证删除日记导致等级下降时已经学会的动作不会被收回。 */
export function resolveUnlockedBehaviorFromList(
  behavior: PetBehavior,
  unlocked: readonly PetBehavior[],
): PetBehavior {
  if (unlocked.includes(behavior)) return behavior
  if (behavior === 'excited') return 'happy'
  return behavior
}

/** 用户手动选择的心情 -> 立即反应（第一阶段反馈）。 */
export function mapMoodToBehavior(mood: MoodId): PetBehavior {
  switch (mood) {
    case '开心':
      return 'happy'
    case '疲惫':
      return 'sleepy'
    case '低落':
      return 'comfort'
    case '烦躁':
      return 'comfort'
    case '平静':
    default:
      return 'idle'
  }
}

/** 旧的 PetAction 文案 -> 新行为状态，用于读取旧版本存储。 */
export function mapActionToBehavior(action: PetAction, mood?: MoodId | null): PetBehavior {
  switch (action) {
    case '开心游动':
      return 'happy'
    case '活泼互动':
      return 'excited'
    case '靠近陪伴':
      return 'comfort'
    case '温柔回应':
      return 'comfort'
    case '星光安抚':
      return 'comfort'
    case '安静陪伴':
    default:
      if (mood === '疲惫') return 'sleepy'
      if (mood === '平静') return 'idle'
      return 'comfort'
  }
}

/** 从 AI 解读推导一个用于展示的宠物心情。 */
export function moodFromAnalysis(analysis: EmotionAnalysis): MoodId {
  const { primaryEmotion } = analysis
  if (primaryEmotion === '开心' || primaryEmotion === '满足' || primaryEmotion === '期待') return '开心'
  if (primaryEmotion === '疲惫') return '疲惫'
  if (['低落', '难过', '孤独', '愧疚'].includes(primaryEmotion)) return '低落'
  if (['焦虑', '担忧', '烦躁', '愤怒', '迷茫', '其他'].includes(primaryEmotion)) return '烦躁'
  return '平静'
}

/**
 * AI 情绪解读 -> 行为。这里同时使用情绪、强度与陪伴需求：
 * 同样是开心，强度高/需要庆祝时会想跃起，强度低时只是安静游动；
 * 同样是难过，需要空间时会先放慢并陪在身边，需要陪伴时会贴近。
 */
export function mapAnalysisToBehavior(analysis: EmotionAnalysis): PetBehavior {
  const primary = analysis.primaryEmotion
  const secondary = analysis.secondaryEmotions ?? []
  const intensity = analysis.emotionIntensity
  const need = analysis.companionshipNeed

  const positive = primary === '开心' || primary === '满足' || primary === '期待'
  const negative = primary === '难过' || primary === '低落' || primary === '孤独' || primary === '愧疚'
  const anxious =
    primary === '焦虑' ||
    primary === '担忧' ||
    primary === '烦躁' ||
    primary === '愤怒' ||
    primary === '迷茫' ||
    primary === '其他'
  const hasLightSecondary = secondary.some(
    (label) => label === '开心' || label === '满足' || label === '期待',
  )

  // 需要空间：先把动作放慢，不追着用户跑。疲惫时直接打盹；否则安静靠近。
  if (need === '空间') {
    if (primary === '疲惫') return 'sleepy'
    return 'comfort'
  }

  if (primary === '疲惫') {
    return need === '鼓励' ? 'comfort' : 'sleepy'
  }

  if (negative) {
    return 'comfort'
  }

  if (anxious) {
    return 'comfort'
  }

  if (primary === '平静') {
    // 「松了一口气」常被解读为平静 + 次要的开心/满足：此时应轻轻游动，而不是完全不动。
    if (hasLightSecondary && intensity >= 3) return 'happy'
    if (need === '鼓励' || need === '安慰') return 'comfort'
    return 'idle'
  }

  if (positive) {
    if (need === '倾听' || need === '安慰') return 'happy'
    if (need === '鼓励') return intensity >= 3 ? 'excited' : 'happy'
    if (intensity >= 4) return 'excited'
    if (primary === '期待' && intensity >= 3) return 'excited'
    return 'happy'
  }

  return 'idle'
}

export function moodForBehavior(behavior: PetBehavior): MoodId {
  return PET_STATE_META[behavior].mood
}

/** 在固定顺序里挑选一句互动语句，不使用随机数。 */
export function pickBehaviorPhrase(behavior: PetBehavior, seed: number): string {
  const list = PET_STATE_META[behavior].phrases
  const index = Math.abs(Math.floor(seed)) % list.length
  return list[index]
}

export interface PetBehaviorRuntimeState {
  behavior: PetBehavior
  baseBehavior: PetBehavior
  resting: boolean
  source: PetBehaviorSource
  priority: number
  startedAt: number
  expiresAt: number | null
  /** 每次真正发生状态切换时递增，便于组件做过渡。 */
  version: number
}

export interface PetBehaviorTriggerOptions {
  source?: PetBehaviorSource
  priority?: number
  temporary?: boolean
  durationMs?: number | null
  now?: number
  force?: boolean
}

export function effectiveBaseBehavior(state: PetBehaviorRuntimeState): PetBehavior {
  return state.resting ? 'resting' : state.baseBehavior
}

export function createPetBehaviorRuntime(
  baseBehavior: PetBehavior = 'idle',
  resting = false,
  now = Date.now(),
): PetBehaviorRuntimeState {
  const base = normalizeBaseBehavior(baseBehavior)
  const behavior: PetBehavior = resting ? 'resting' : base
  return {
    behavior,
    baseBehavior: base,
    resting,
    source: 'restore',
    priority: getBehaviorPriority(behavior),
    startedAt: now,
    expiresAt: null,
    version: 0,
  }
}

/** 触发一个动作（通常是临时动作）。优先级低的请求会被当前动作挡住。 */
export function triggerPetBehavior(
  state: PetBehaviorRuntimeState,
  behavior: PetBehavior,
  options: PetBehaviorTriggerOptions = {},
): PetBehaviorRuntimeState {
  if (behavior === 'resting') return state

  const now = options.now ?? Date.now()
  const priority = options.priority ?? getBehaviorPriority(behavior)
  const temporary =
    options.temporary ?? (options.durationMs != null || PET_STATE_META[behavior].temporaryMs != null)
  const active = state.expiresAt === null || state.expiresAt > now
  if (!options.force && active && priority < state.priority) return state

  if (behavior === state.behavior && active) {
    // 同一个动作被连续触发时只延长计时，不重新开始动画，避免连续点击造成抖动。
    if (!temporary) {
      return { ...state, priority, source: options.source ?? state.source, expiresAt: null }
    }
    const duration = options.durationMs ?? PET_STATE_META[behavior].temporaryMs ?? 4000
    return {
      ...state,
      priority,
      source: options.source ?? state.source,
      expiresAt: now + Math.max(200, duration),
    }
  }

  const duration = options.durationMs ?? PET_STATE_META[behavior].temporaryMs ?? 4000
  return {
    ...state,
    behavior,
    priority,
    source: options.source ?? 'interaction',
    startedAt: now,
    expiresAt: temporary ? now + Math.max(200, duration) : null,
    version: state.version + 1,
  }
}

/**
 * 更新常驻底态（手动心情 / AI 解读）。如果当前有更高优先级的临时动作，
 * 底态会先被记住，等临时动作结束后自然过渡过去。
 */
export function setPetBaseBehavior(
  state: PetBehaviorRuntimeState,
  behavior: PetBehavior,
  options: { priority?: number; source?: PetBehaviorSource; now?: number } = {},
): PetBehaviorRuntimeState {
  const now = options.now ?? Date.now()
  const base = normalizeBaseBehavior(behavior)
  const priority = options.priority ?? getBehaviorPriority(base)
  if (state.resting) {
    return { ...state, baseBehavior: base }
  }

  const active = state.expiresAt !== null && state.expiresAt > now
  if (active && priority < state.priority) {
    return { ...state, baseBehavior: base }
  }

  if (state.behavior === base) {
    return {
      ...state,
      baseBehavior: base,
      priority,
      source: options.source ?? 'mood',
      expiresAt: null,
    }
  }

  return {
    ...state,
    baseBehavior: base,
    behavior: base,
    priority,
    source: options.source ?? 'mood',
    startedAt: now,
    expiresAt: null,
    version: state.version + 1,
  }
}

/** 临时动作到时，回到休息底态或情绪底态。 */
export function expirePetBehavior(
  state: PetBehaviorRuntimeState,
  now = Date.now(),
): PetBehaviorRuntimeState {
  if (state.expiresAt === null || now < state.expiresAt) return state
  const target = effectiveBaseBehavior(state)
  if (state.behavior === target) {
    return { ...state, expiresAt: null }
  }
  return {
    ...state,
    behavior: target,
    priority: getBehaviorPriority(target),
    source: state.resting ? 'rest' : 'idle',
    startedAt: now,
    expiresAt: null,
    version: state.version + 1,
  }
}

export function enterRestMode(
  state: PetBehaviorRuntimeState,
  now = Date.now(),
): PetBehaviorRuntimeState {
  if (state.resting && state.behavior === 'resting') return state
  return {
    ...state,
    resting: true,
    behavior: 'resting',
    priority: getBehaviorPriority('resting'),
    source: 'rest',
    startedAt: now,
    expiresAt: null,
    version: state.version + 1,
  }
}

export function exitRestMode(
  state: PetBehaviorRuntimeState,
  now = Date.now(),
): PetBehaviorRuntimeState {
  if (!state.resting) return state
  const target = state.baseBehavior
  return {
    ...state,
    resting: false,
    behavior: target,
    priority: getBehaviorPriority(target),
    source: 'rest',
    startedAt: now,
    expiresAt: null,
    version: state.version + 1,
  }
}

/** 宠物空间可以请求回到当前底态（例如用户主动结束临时互动）。 */
export function releaseTemporaryBehavior(
  state: PetBehaviorRuntimeState,
  now = Date.now(),
): PetBehaviorRuntimeState {
  if (state.expiresAt === null) return state
  const target = effectiveBaseBehavior(state)
  if (state.behavior === target) return { ...state, expiresAt: null }
  return {
    ...state,
    behavior: target,
    priority: getBehaviorPriority(target),
    source: state.resting ? 'rest' : 'idle',
    startedAt: now,
    expiresAt: null,
    version: state.version + 1,
  }
}
