import type {
  EmotionAnalysisRecord,
  MoodId,
  PetBehavior,
  PetBehaviorRecord,
  PetChatMessage,
  PetCompanionState,
  PetDailyCounters,
  PetInteractionCounts,
  PetInteractionKind,
  PetInteractionRecord,
  PetPhraseSource,
  PetRecentEmotion,
} from '../types'
import { isCompanionshipNeed, isEmotionLabel } from './emotion'
import { todayKey } from './date'
import { isMoodId, PET_DEFAULT_MOOD } from './moods'
import {
  isPetBehavior,
  mapActionToBehavior,
  mapAnalysisToBehavior,
  mapMoodToBehavior,
  moodFromAnalysis,
  normalizeBaseBehavior,
  PET_BEHAVIORS,
  PET_STATE_META,
  resolveUnlockedBehavior,
  resolveUnlockedBehaviorFromList,
  unlockedBehaviorList,
} from './petBehavior'

/** 宠物状态自身的 schema 版本；项目整体的 meta schema 版本在 storage.ts。 */
export const PET_STATE_SCHEMA_VERSION = 1
export const MAX_PET_HISTORY = 80
export const MAX_PET_CHAT_MESSAGES = 24
export const MAX_PET_PHRASE_CHARS = 160
export const MAX_PET_CHAT_CHARS = 1000
export const REST_REWARD_MIN_MS = 30_000

export const PET_INTERACTION_KINDS: readonly PetInteractionKind[] = [
  'petting',
  'bubble',
  'rest',
  'chat',
  'diary',
  'mood',
]

const PHRASE_SOURCES: readonly PetPhraseSource[] = [
  ...PET_INTERACTION_KINDS,
  'analysis',
  'greeting',
  'rest',
]

export interface PetInteractionRule {
  label: string
  gain: number
  cooldownMs: number
  dailyCap: number
  energyCost: number
}

/**
 * 亲密度规则：每次互动都会记录次数，但同一个动作只有在冷却结束、当日未超上限、
 * 且不是同一来源重复提交时才增长亲密度。这样重复点击不会刷分，停一停也不会扣分。
 */
export const PET_INTERACTION_RULES: Record<PetInteractionKind, PetInteractionRule> = {
  petting: { label: '摸摸', gain: 2, cooldownMs: 12_000, dailyCap: 30, energyCost: 0.5 },
  bubble: { label: '泡泡', gain: 1, cooldownMs: 5_000, dailyCap: 40, energyCost: 0.6 },
  rest: { label: '休息', gain: 3, cooldownMs: 30 * 60 * 1_000, dailyCap: 3, energyCost: 0 },
  chat: { label: '聊天', gain: 2, cooldownMs: 45_000, dailyCap: 20, energyCost: 1.5 },
  diary: { label: '日记', gain: 3, cooldownMs: 0, dailyCap: 10, energyCost: 0 },
  mood: { label: '心情', gain: 1, cooldownMs: 0, dailyCap: 1, energyCost: 0 },
}

export type PetInteractionBlock = 'cooldown' | 'daily-cap' | 'duplicate'

export interface PetInteractionResult {
  state: PetCompanionState
  gain: number
  accepted: boolean
  blockedBy?: PetInteractionBlock
}

export interface PetRestRewardResult extends PetInteractionResult {
  claimed: boolean
}

export function isPetInteractionKind(value: unknown): value is PetInteractionKind {
  return (
    typeof value === 'string' &&
    (PET_INTERACTION_KINDS as readonly string[]).includes(value)
  )
}

export function isPetPhraseSource(value: unknown): value is PetPhraseSource {
  return (
    typeof value === 'string' &&
    (PHRASE_SOURCES as readonly string[]).includes(value)
  )
}

function isChatRole(value: unknown): value is PetChatMessage['role'] {
  return value === 'user' || value === 'assistant'
}

function clampNumber(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value))
}

function clampEnergy(value: number): number {
  return Math.round(clampNumber(Number.isFinite(value) ? value : 70, 0, 100) * 10) / 10
}

function finiteInteger(value: unknown, fallback: number, minimum = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.max(minimum, Math.floor(value))
}

function validDateString(value: unknown, fallback: string): string {
  if (typeof value !== 'string' || !value) return fallback
  return Number.isFinite(Date.parse(value)) ? value : fallback
}

function validDateOrNull(value: unknown): string | null {
  if (typeof value !== 'string' || !value) return null
  return Number.isFinite(Date.parse(value)) ? value : null
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength)
}

export function createPetId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function createEmptyInteractionCounts(): PetInteractionCounts {
  return { petting: 0, bubble: 0, rest: 0, chat: 0, diary: 0, mood: 0 }
}

export function createDailyCounters(date = todayKey()): PetDailyCounters {
  return { date, ...createEmptyInteractionCounts() }
}

function normalizeCounts(value: unknown): PetInteractionCounts {
  const counts = createEmptyInteractionCounts()
  if (!value || typeof value !== 'object' || Array.isArray(value)) return counts
  const record = value as Record<string, unknown>
  for (const kind of PET_INTERACTION_KINDS) {
    counts[kind] = finiteInteger(record[kind], 0, 0)
  }
  return counts
}

function normalizeInteractionsPartial(
  value: Partial<PetInteractionCounts> | undefined,
): PetInteractionCounts {
  return normalizeCounts(value)
}

export interface PetStateInitInput {
  now?: Date
  currentMood?: MoodId
  baseBehavior?: PetBehavior
  growthLevel?: number
  energy?: number
  intimacy?: number
  interactions?: Partial<PetInteractionCounts>
  recentEmotion?: PetRecentEmotion | null
  lastPhrase?: string
  lastPhraseAt?: string
  lastPhraseSource?: PetPhraseSource | null
  lastPhraseEntryId?: string | null
}

export function createDefaultPetState(input: PetStateInitInput = {}): PetCompanionState {
  const now = input.now ?? new Date()
  const stamp = now.toISOString()
  const currentMood = input.currentMood ?? PET_DEFAULT_MOOD
  const baseBehavior = normalizeBaseBehavior(input.baseBehavior ?? mapMoodToBehavior(currentMood))
  const level = Math.max(1, Math.floor(input.growthLevel ?? 1) || 1)
  const phrase = cleanText(input.lastPhrase, MAX_PET_PHRASE_CHARS) || PET_STATE_META[baseBehavior].message

  return {
    schemaVersion: PET_STATE_SCHEMA_VERSION,
    currentMood,
    baseBehavior,
    resting: false,
    restStartedAt: null,
    restRewardClaimed: false,
    energy: clampEnergy(input.energy ?? 70),
    intimacy: finiteInteger(input.intimacy, 0, 0),
    growthLevel: level,
    interactions: normalizeInteractionsPartial(input.interactions),
    daily: createDailyCounters(todayKey(now)),
    history: [],
    recentEmotion: input.recentEmotion ?? null,
    unlockedBehaviors: unlockedBehaviorList(level),
    lastPhrase: phrase,
    lastPhraseAt: validDateString(input.lastPhraseAt, stamp),
    lastPhraseSource: isPetPhraseSource(input.lastPhraseSource) ? input.lastPhraseSource : null,
    lastPhraseEntryId: typeof input.lastPhraseEntryId === 'string' ? input.lastPhraseEntryId : null,
    lastGreetingId: null,
    lastGreetedAt: null,
    chat: [],
    lastEnergyUpdateAt: stamp,
    createdAt: stamp,
    updatedAt: stamp,
  }
}

function parseRecentEmotion(value: unknown): PetRecentEmotion | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const record = value as Record<string, unknown>
  if (typeof record.entryId !== 'string' || !record.entryId.trim()) return null
  if (!isEmotionLabel(record.primaryEmotion)) return null
  if (typeof record.emotionIntensity !== 'number') return null
  if (
    !Number.isInteger(record.emotionIntensity) ||
    record.emotionIntensity < 1 ||
    record.emotionIntensity > 5
  ) {
    return null
  }
  if (!isCompanionshipNeed(record.companionshipNeed)) return null
  if (!isPetBehavior(record.behavior)) return null
  const analyzedAt = validDateOrNull(record.analyzedAt)
  if (!analyzedAt) return null
  return {
    entryId: record.entryId.trim(),
    primaryEmotion: record.primaryEmotion,
    emotionIntensity: record.emotionIntensity,
    companionshipNeed: record.companionshipNeed,
    behavior: record.behavior,
    analyzedAt,
  }
}

function parseHistory(value: unknown, now: Date): PetInteractionRecord[] {
  if (!Array.isArray(value)) return []
  const fallbackAt = now.toISOString()
  const records: PetInteractionRecord[] = []
  const ids = new Set<string>()
  for (const item of value) {
    if (records.length >= MAX_PET_HISTORY) break
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const record = item as Record<string, unknown>
    if (!isPetInteractionKind(record.kind)) continue
    const at = validDateOrNull(record.at)
    if (!at) continue
    const id =
      typeof record.id === 'string' && record.id.trim() && !ids.has(record.id.trim())
        ? record.id.trim()
        : createPetId('pet-event')
    ids.add(id)
    const gain = Math.min(10, finiteInteger(record.gain, 0, 0))
    const sourceId = cleanText(record.sourceId, 120)
    records.push({
      id,
      kind: record.kind,
      at: at || fallbackAt,
      gain,
      ...(sourceId ? { sourceId } : {}),
    })
  }
  return records
}

function parseChat(value: unknown, now: Date): PetChatMessage[] {
  if (!Array.isArray(value)) return []
  const fallbackAt = now.toISOString()
  const messages: PetChatMessage[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const record = item as Record<string, unknown>
    if (!isChatRole(record.role)) continue
    const text = typeof record.text === 'string' ? record.text.trim().slice(0, MAX_PET_CHAT_CHARS) : ''
    if (!text) continue
    const at = validDateOrNull(record.createdAt) ?? fallbackAt
    const id =
      typeof record.id === 'string' && record.id.trim() ? record.id.trim() : createPetId('pet-chat')
    const behavior = isPetBehavior(record.behavior) ? record.behavior : undefined
    messages.push({
      id,
      role: record.role,
      text,
      createdAt: at,
      ...(behavior && record.role === 'assistant' ? { behavior } : {}),
    })
  }
  return messages.slice(-MAX_PET_CHAT_MESSAGES)
}

export interface ParsedPetState {
  state: PetCompanionState
  /** 读取到的是旧 schema，调用方应当把修复后的结果写回。 */
  migrated: boolean
}

export function parsePetStateDetailed(
  value: unknown,
  now = new Date(),
): ParsedPetState | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const record = value as Record<string, unknown>
  const markerKeys = [
    'schemaVersion',
    'currentMood',
    'baseBehavior',
    'energy',
    'intimacy',
    'interactions',
    'history',
    'chat',
  ]
  if (!markerKeys.some((key) => key in record)) return null

  const rawVersion =
    typeof record.schemaVersion === 'number' && Number.isFinite(record.schemaVersion)
      ? Math.max(0, Math.floor(record.schemaVersion))
      : 0
  const stamp = now.toISOString()
  const today = todayKey(now)

  const currentMood: MoodId = isMoodId(record.currentMood) ? record.currentMood : PET_DEFAULT_MOOD
  const fallbackBase = mapMoodToBehavior(currentMood)
  const baseBehavior = normalizeBaseBehavior(
    isPetBehavior(record.baseBehavior) ? record.baseBehavior : fallbackBase,
  )
  const level = finiteInteger(record.growthLevel, 1, 1)

  const storedDaily = record.daily
  let daily = createDailyCounters(today)
  if (storedDaily && typeof storedDaily === 'object' && !Array.isArray(storedDaily)) {
    const dailyRecord = storedDaily as Record<string, unknown>
    const storedDate = typeof dailyRecord.date === 'string' ? dailyRecord.date : ''
    const counts = normalizeCounts(dailyRecord)
    daily = storedDate === today ? { ...counts, date: today } : createDailyCounters(today)
  }

  const resting = record.resting === true
  const restStartedAt = resting
    ? (validDateOrNull(record.restStartedAt) ?? stamp)
    : null

  const parsedUnlocked = Array.isArray(record.unlockedBehaviors)
    ? record.unlockedBehaviors.filter(
        (item): item is PetBehavior => isPetBehavior(item) && item !== 'resting',
      )
    : []
  const unlockedSet = new Set<PetBehavior>([
    ...unlockedBehaviorList(level),
    ...parsedUnlocked,
  ])
  const unlockedBehaviors = PET_BEHAVIORS.filter((item) => unlockedSet.has(item))

  const phrase =
    cleanText(record.lastPhrase, MAX_PET_PHRASE_CHARS) || PET_STATE_META[baseBehavior].message

  return {
    migrated: rawVersion !== PET_STATE_SCHEMA_VERSION,
    state: {
      schemaVersion: PET_STATE_SCHEMA_VERSION,
      currentMood,
      baseBehavior,
      resting,
      restStartedAt,
      restRewardClaimed: resting && record.restRewardClaimed === true,
      energy:
        typeof record.energy === 'number' && Number.isFinite(record.energy)
          ? clampEnergy(record.energy)
          : 70,
      intimacy: finiteInteger(record.intimacy, 0, 0),
      growthLevel: level,
      interactions: normalizeCounts(record.interactions),
      daily,
      history: parseHistory(record.history, now),
      recentEmotion: parseRecentEmotion(record.recentEmotion),
      unlockedBehaviors,
      lastPhrase: phrase,
      lastPhraseAt: validDateString(record.lastPhraseAt, stamp),
      lastPhraseSource: isPetPhraseSource(record.lastPhraseSource)
        ? record.lastPhraseSource
        : null,
      lastPhraseEntryId:
        typeof record.lastPhraseEntryId === 'string' && record.lastPhraseEntryId.trim()
          ? record.lastPhraseEntryId.trim()
          : null,
      lastGreetingId:
        typeof record.lastGreetingId === 'string' && record.lastGreetingId.trim()
          ? record.lastGreetingId.trim().slice(0, 120)
          : null,
      lastGreetedAt: validDateOrNull(record.lastGreetedAt),
      chat: parseChat(record.chat, now),
      lastEnergyUpdateAt: validDateString(record.lastEnergyUpdateAt, stamp),
      createdAt: validDateString(record.createdAt, stamp),
      updatedAt: validDateString(record.updatedAt, stamp),
    },
  }
}

export function parsePetState(value: unknown, now = new Date()): PetCompanionState | null {
  return parsePetStateDetailed(value, now)?.state ?? null
}

export interface LegacyPetStateContext {
  now?: Date
  todayMood: MoodId | null
  legacyPet: PetBehaviorRecord | null
  latestAnalysis: { entryId: string; record: EmotionAnalysisRecord } | null
  growthLevel: number
  entryCount: number
  moodDayCount: number
  echoCount: number
  memoryCount: number
}

/**
 * 旧版本（schema v3 及更早）没有独立的宠物状态。
 * 迁移只读取旧记录推导初始值，不修改也不清空任何旧数据。
 */
export function migrateLegacyPetState(context: LegacyPetStateContext): PetCompanionState {
  const now = context.now ?? new Date()
  const stamp = now.toISOString()
  const level = Math.max(1, Math.floor(context.growthLevel) || 1)
  const unlocked = unlockedBehaviorList(level)

  let currentMood: MoodId =
    context.legacyPet?.mood ??
    (context.latestAnalysis
      ? moodFromAnalysis(context.latestAnalysis.record)
      : context.todayMood) ??
    PET_DEFAULT_MOOD
  if (!isMoodId(currentMood)) currentMood = PET_DEFAULT_MOOD

  let behavior: PetBehavior
  if (context.legacyPet) {
    behavior = mapActionToBehavior(context.legacyPet.action, context.legacyPet.mood)
  } else if (context.latestAnalysis) {
    behavior = mapAnalysisToBehavior(context.latestAnalysis.record)
  } else {
    behavior = mapMoodToBehavior(currentMood)
  }
  behavior = normalizeBaseBehavior(
    resolveUnlockedBehaviorFromList(resolveUnlockedBehavior(behavior, level), unlocked),
  )

  const latestRecord = context.latestAnalysis?.record ?? null
  const recentEmotion: PetRecentEmotion | null =
    context.latestAnalysis && latestRecord
      ? {
          entryId: context.latestAnalysis.entryId,
          primaryEmotion: latestRecord.primaryEmotion,
          emotionIntensity: latestRecord.emotionIntensity,
          companionshipNeed: latestRecord.companionshipNeed,
          behavior: resolveUnlockedBehaviorFromList(behavior, unlocked),
          analyzedAt: latestRecord.analyzedAt,
        }
      : null

  const seededIntimacy = Math.min(
    30,
    context.entryCount * 2 +
      context.moodDayCount +
      context.echoCount +
      context.memoryCount,
  )

  return {
    ...createDefaultPetState({
      now,
      currentMood,
      baseBehavior: behavior,
      growthLevel: level,
      intimacy: seededIntimacy,
      interactions: {
        diary: context.entryCount,
        mood: context.moodDayCount,
      },
      recentEmotion,
      lastPhrase: context.legacyPet?.message ?? PET_STATE_META[behavior].message,
      lastPhraseAt: context.legacyPet?.updatedAt ?? latestRecord?.analyzedAt ?? stamp,
      lastPhraseSource: context.legacyPet || latestRecord ? 'analysis' : context.todayMood ? 'mood' : null,
      lastPhraseEntryId:
        context.legacyPet?.sourceEntryId ?? context.latestAnalysis?.entryId ?? null,
    }),
    unlockedBehaviors: unlocked,
  }
}

/** 跨天时重置当日计数；历史互动记录永久保留（受上限约束）。 */
export function syncPetDaily(state: PetCompanionState, now = new Date()): PetCompanionState {
  const date = todayKey(now)
  if (state.daily.date === date) return state
  return { ...state, daily: createDailyCounters(date) }
}

/**
 * 精力会随时间慢慢恢复：休息时每分钟 +1，平时每分钟 +0.2。
 * 使用小数保存，展示时再取整；任何互动都不会因为精力低而被禁用。
 */
export function recoverPetEnergy(state: PetCompanionState, now = new Date()): PetCompanionState {
  const last = Date.parse(state.lastEnergyUpdateAt)
  const stamp = now.toISOString()
  if (!Number.isFinite(last)) {
    return { ...state, lastEnergyUpdateAt: stamp }
  }
  const minutes = (now.getTime() - last) / 60_000
  if (minutes <= 0) return state
  const ratePerMinute = state.resting ? 1 : 0.2
  const energy = clampEnergy(state.energy + minutes * ratePerMinute)
  return { ...state, energy, lastEnergyUpdateAt: stamp }
}

export function applyPetInteraction(
  state: PetCompanionState,
  kind: PetInteractionKind,
  options: { now?: Date; sourceId?: string } = {},
): PetInteractionResult {
  const now = options.now ?? new Date()
  const stamp = now.toISOString()
  const synced = recoverPetEnergy(syncPetDaily(state, now), now)
  const rule = PET_INTERACTION_RULES[kind]
  const sourceId = cleanText(options.sourceId, 120) || undefined

  const duplicate = Boolean(
    sourceId &&
      synced.history.some(
        (item) => item.kind === kind && item.sourceId === sourceId && item.gain > 0,
      ),
  )
  const lastGain = synced.history.find((item) => item.kind === kind && item.gain > 0)
  const elapsed = lastGain ? now.getTime() - Date.parse(lastGain.at) : Number.POSITIVE_INFINITY
  const cooling = rule.cooldownMs > 0 && Number.isFinite(elapsed) && elapsed < rule.cooldownMs
  const dailyCapped = synced.daily[kind] >= rule.dailyCap

  let gain = 0
  let blockedBy: PetInteractionBlock | undefined
  if (duplicate) blockedBy = 'duplicate'
  else if (dailyCapped) blockedBy = 'daily-cap'
  else if (cooling) blockedBy = 'cooldown'
  else gain = rule.gain

  const next: PetCompanionState = {
    ...synced,
    energy: clampEnergy(synced.energy - rule.energyCost),
    intimacy: synced.intimacy + gain,
    interactions: {
      ...synced.interactions,
      [kind]: synced.interactions[kind] + 1,
    },
    daily: {
      ...synced.daily,
      [kind]: synced.daily[kind] + 1,
    },
    history: [
      {
        id: createPetId('pet-event'),
        kind,
        at: stamp,
        gain,
        ...(sourceId ? { sourceId } : {}),
      },
      ...synced.history,
    ].slice(0, MAX_PET_HISTORY),
    lastEnergyUpdateAt: stamp,
    updatedAt: stamp,
  }

  return { state: next, gain, accepted: gain > 0, ...(blockedBy ? { blockedBy } : {}) }
}

export function markRestStart(state: PetCompanionState, now = new Date()): PetCompanionState {
  const stamp = now.toISOString()
  return {
    ...state,
    resting: true,
    restStartedAt: stamp,
    restRewardClaimed: false,
    updatedAt: stamp,
  }
}

export function markRestEnd(state: PetCompanionState, now = new Date()): PetCompanionState {
  return {
    ...state,
    resting: false,
    restStartedAt: null,
    restRewardClaimed: false,
    updatedAt: now.toISOString(),
  }
}

export function claimRestReward(
  state: PetCompanionState,
  now = new Date(),
): PetRestRewardResult {
  if (!state.resting || !state.restStartedAt || state.restRewardClaimed) {
    return { state, gain: 0, accepted: false, claimed: false }
  }
  const started = Date.parse(state.restStartedAt)
  if (!Number.isFinite(started) || now.getTime() - started < REST_REWARD_MIN_MS) {
    return { state, gain: 0, accepted: false, claimed: false }
  }
  const marked: PetCompanionState = {
    ...state,
    restRewardClaimed: true,
    updatedAt: now.toISOString(),
  }
  const result = applyPetInteraction(marked, 'rest', {
    now,
    sourceId: state.restStartedAt,
  })
  return { ...result, claimed: true }
}

export function applyMoodReaction(
  state: PetCompanionState,
  input: { mood: MoodId; behavior: PetBehavior; phrase?: string; now?: Date },
): PetCompanionState {
  const now = input.now ?? new Date()
  const baseBehavior = normalizeBaseBehavior(input.behavior)
  return setPetPhrase(
    {
      ...state,
      currentMood: input.mood,
      baseBehavior,
      updatedAt: now.toISOString(),
    },
    {
      text: input.phrase ?? PET_STATE_META[baseBehavior].message,
      source: 'mood',
      now,
      entryId: null,
    },
  )
}

export function applyAnalysisReaction(
  state: PetCompanionState,
  input: {
    entryId: string
    analysis: EmotionAnalysisRecord
    behavior: PetBehavior
    phrase?: string
    now?: Date
  },
): PetCompanionState {
  const now = input.now ?? new Date()
  const behavior = resolveUnlockedBehaviorFromList(input.behavior, state.unlockedBehaviors)
  const baseBehavior = normalizeBaseBehavior(behavior)
  const recentEmotion: PetRecentEmotion = {
    entryId: input.entryId,
    primaryEmotion: input.analysis.primaryEmotion,
    emotionIntensity: input.analysis.emotionIntensity,
    companionshipNeed: input.analysis.companionshipNeed,
    behavior,
    analyzedAt: input.analysis.analyzedAt,
  }
  return setPetPhrase(
    {
      ...state,
      currentMood: moodFromAnalysis(input.analysis),
      baseBehavior,
      recentEmotion,
      updatedAt: now.toISOString(),
    },
    {
      text: input.phrase ?? PET_STATE_META[behavior].message,
      source: 'analysis',
      now,
      entryId: input.entryId,
    },
  )
}

export function setPetPhrase(
  state: PetCompanionState,
  input: {
    text: string
    source: PetPhraseSource | null
    now?: Date
    entryId?: string | null
  },
): PetCompanionState {
  const now = input.now ?? new Date()
  const text = cleanText(input.text, MAX_PET_PHRASE_CHARS)
  if (!text) return state
  return {
    ...state,
    lastPhrase: text,
    lastPhraseAt: now.toISOString(),
    lastPhraseSource: input.source,
    lastPhraseEntryId: input.entryId ?? null,
    updatedAt: now.toISOString(),
  }
}

export function appendPetChatMessage(
  state: PetCompanionState,
  message: Omit<PetChatMessage, 'id' | 'createdAt'> & { id?: string; createdAt?: string },
  now = new Date(),
): PetCompanionState {
  const text = cleanText(message.text, MAX_PET_CHAT_CHARS)
  if (!text || !isChatRole(message.role)) return state
  const createdAt = validDateOrNull(message.createdAt) ?? now.toISOString()
  const id = typeof message.id === 'string' && message.id.trim()
    ? message.id.trim()
    : createPetId('pet-chat')
  const behavior =
    message.role === 'assistant' && isPetBehavior(message.behavior) ? message.behavior : undefined
  const nextMessage: PetChatMessage = {
    id,
    role: message.role,
    text,
    createdAt,
    ...(behavior ? { behavior } : {}),
  }
  const chat = [...state.chat, nextMessage].slice(-MAX_PET_CHAT_MESSAGES)
  const next: PetCompanionState = {
    ...state,
    chat,
    updatedAt: now.toISOString(),
  }
  if (message.role === 'assistant') {
    return setPetPhrase(next, {
      text,
      source: 'chat',
      now,
      entryId: null,
    })
  }
  return next
}

export function markPetGreeting(
  state: PetCompanionState,
  input: { id: string; text: string; now?: Date },
): PetCompanionState {
  const now = input.now ?? new Date()
  return setPetPhrase(
    {
      ...state,
      lastGreetingId: input.id,
      lastGreetedAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    { text: input.text, source: 'greeting', now, entryId: null },
  )
}

export function syncPetGrowth(
  state: PetCompanionState,
  level: number,
): PetCompanionState {
  const safeLevel = Math.max(1, Math.floor(level) || 1)
  const learned = new Set<PetBehavior>([
    ...state.unlockedBehaviors,
    ...unlockedBehaviorList(safeLevel),
  ])
  const unlockedBehaviors = PET_BEHAVIORS.filter((item) => learned.has(item))
  const baseBehavior = normalizeBaseBehavior(state.baseBehavior)
  const unlockedUnchanged =
    unlockedBehaviors.length === state.unlockedBehaviors.length &&
    unlockedBehaviors.every((item) => state.unlockedBehaviors.includes(item))
  if (
    state.growthLevel === safeLevel &&
    state.baseBehavior === baseBehavior &&
    unlockedUnchanged
  ) {
    return state
  }
  return {
    ...state,
    growthLevel: safeLevel,
    baseBehavior,
    unlockedBehaviors,
  }
}

/** 删除日记时清理宠物状态里对它的引用，保留已经建立的亲密度。 */
export function removeEntryFromPetState(
  state: PetCompanionState,
  entryId: string,
  now = new Date(),
): PetCompanionState {
  const history = state.history.filter((item) => item.sourceId !== entryId)
  const recentEmotion =
    state.recentEmotion?.entryId === entryId ? null : state.recentEmotion
  const phraseTouched = state.lastPhraseEntryId === entryId
  const next: PetCompanionState = {
    ...state,
    history,
    recentEmotion,
    updatedAt: now.toISOString(),
  }
  if (!phraseTouched) return next
  return setPetPhrase(
    { ...next, lastPhraseEntryId: null },
    {
      text: PET_STATE_META[normalizeBaseBehavior(state.baseBehavior)].message,
      source: null,
      now,
      entryId: null,
    },
  )
}

/** 读取「最近一次情绪解读」时使用的排序辅助。 */
export function pickLatestAnalysis(
  analyses: Readonly<Record<string, EmotionAnalysisRecord>>,
): { entryId: string; record: EmotionAnalysisRecord } | null {
  let latest: { entryId: string; record: EmotionAnalysisRecord } | null = null
  for (const [entryId, record] of Object.entries(analyses)) {
    if (!latest) {
      latest = { entryId, record }
      continue
    }
    if (Date.parse(record.analyzedAt) > Date.parse(latest.record.analyzedAt)) {
      latest = { entryId, record }
    }
  }
  return latest
}
