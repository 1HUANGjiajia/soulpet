import type {
  CompanionEcho,
  DiaryDraft,
  DiaryEntry,
  EmotionAnalysisRecord,
  MemoryExtractionState,
  MoodId,
  PetBehaviorRecord,
  PetCompanionState,
  QuoteFavorite,
  SoulpetMeta,
  UnlockId,
  UserMemory,
} from '../types'
import { toDateKey } from './date'
import { isMoodId } from './moods'
import { isDailyQuoteTheme, isDailyQuoteType } from './dailyQuotes'
import { clampImportance, isMemoryCategory, parseEmotionAnalysis } from './emotion'
import { normalizeMemoryContent } from './memory'
import { parsePetBehavior } from './pet'
import { parsePetStateDetailed } from './petState'
import { isUnlockId } from './experiences'

export const STORAGE_KEYS = {
  diaries: 'soulpet-diaries',
  moods: 'soulpet-moods',
  draft: 'soulpet-diary-draft',
  echoes: 'soulpet-echoes',
  analyses: 'soulpet-analyses',
  memories: 'soulpet-memories',
  pet: 'soulpet-pet',
  /** 独立的宠物状态新键；旧 soulpet-pet 继续保留并继续写入，保证旧数据可读。 */
  petState: 'soulpet-pet-state',
  meta: 'soulpet-meta',
  /** 每日一句的收藏快照；与日记、回信、成长等其它键互不影响。 */
  quoteFavorites: 'soulpet-quote-favorites',
  /** 情绪卡片悬停音乐开关；值只有 'on' / 'off'，与其它数据互不影响。 */
  moodMusicEnabled: 'soulpet-mood-music',
} as const

/**
 * 存储结构版本：
 * - 0 / 1：只有日记、心情、草稿、回信四个旧键；
 * - 2：新增情绪解读（soulpet-analyses）、长期记忆（soulpet-memories）、
 *      宠物行为（soulpet-pet）与元信息（soulpet-meta）；
 * - 3：元信息新增 celebratedUnlocks，记录已经播放过「第一次学会」动效的陪伴动作；
 * - 4：新增独立宠物状态（soulpet-pet-state），保存亲密度、精力、互动记录、
 *      最近一次情绪与已解锁动作。旧键保持原样，迁移只补新值；
 * - 5：新增每日一句收藏（soulpet-quote-favorites），只追加独立键，不迁移、不改写旧数据；
 * - 6：新增情绪卡片悬停音乐开关（soulpet-mood-music，'on' / 'off'），同样只追加独立键。
 * 升级只新增键与字段，不重写旧数据，旧版本键继续原样沿用。
 */
export const STORAGE_SCHEMA_VERSION = 6

export const MAX_DIARY_CHARS = 2000

export type LoadResult<T> =
  | { ok: true; value: T }
  | { ok: false; value: T; error: string }

const READ_ERROR = '本机里的旧记录暂时读取不到。为了保护原有内容，暂时不会覆盖它。'
const PROTECTED_READ_ERROR = '本机里的旧日记数据似乎损坏了。为避免覆盖，这次没有写入新内容。'
const STORAGE_UNAVAILABLE = '这台设备的浏览器暂时不允许使用本地存储，内容只会留在当前页面。'
const STORAGE_FULL = '浏览器的本地存储空间满了。请清理一些站点数据后再试。'

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null
    return window.localStorage
  } catch {
    return null
  }
}

function errorName(error: unknown): string {
  if (error && typeof error === 'object' && 'name' in error) {
    return String(error.name)
  }
  return ''
}

export function storageWriteMessage(error: unknown): string {
  return errorName(error) === 'QuotaExceededError' ? STORAGE_FULL : STORAGE_UNAVAILABLE
}

function hashString(value: string): string {
  let hash = 5381
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 33) ^ value.charCodeAt(index)
  }
  return (hash >>> 0).toString(36)
}

function legacyId(date: string, content: string): string {
  return `legacy-${hashString(`${date}|${content}`)}`
}

export function createEntryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `diary-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function normalizeDiaryArray(rawEntries: readonly unknown[]): DiaryEntry[] {
  const entries: DiaryEntry[] = []
  const usedIds = new Set<string>()

  rawEntries.forEach((value) => {
    if (!value || typeof value !== 'object') return

    const record = value as Record<string, unknown>
    const content = typeof record.content === 'string' ? record.content : ''
    if (!content.trim()) return

    const date = typeof record.date === 'string' ? record.date : ''
    const mood = isMoodId(record.mood) ? record.mood : null
    const rawId =
      typeof record.id === 'string' && record.id.trim().length > 0
        ? record.id.trim()
        : legacyId(date, content)

    let id = rawId
    let suffix = 1
    while (usedIds.has(id)) {
      id = `${rawId}-${suffix}`
      suffix += 1
    }
    usedIds.add(id)

    entries.push({ id, content, mood, date })
  })

  return entries
}

export function loadDiaries(): LoadResult<DiaryEntry[]> {
  const storage = getStorage()
  if (!storage) return { ok: false, value: [], error: STORAGE_UNAVAILABLE }

  try {
    const raw = storage.getItem(STORAGE_KEYS.diaries)
    if (raw === null) return { ok: true, value: [] }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return { ok: false, value: [], error: READ_ERROR }
    }

    return { ok: true, value: normalizeDiaryArray(parsed) }
  } catch {
    return { ok: false, value: [], error: READ_ERROR }
  }
}

/**
 * 只在已有日记数组后面追加新条目，保留旧的原始对象与额外字段。
 * 如果旧数据无法解析，宁可拒绝写入，也不覆盖用户原来的内容。
 */
export function appendDiaryEntry(entry: DiaryEntry): DiaryEntry[] {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)

  const raw = storage.getItem(STORAGE_KEYS.diaries)
  let existing: unknown[] = []

  if (raw !== null) {
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      throw new Error(PROTECTED_READ_ERROR)
    }
    if (!Array.isArray(parsed)) throw new Error(PROTECTED_READ_ERROR)
    existing = parsed
  }

  const nextRaw = [entry, ...existing]

  try {
    storage.setItem(STORAGE_KEYS.diaries, JSON.stringify(nextRaw))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }

  return normalizeDiaryArray(nextRaw)
}

export function deriveMoodHistoryFromEntries(entries: readonly DiaryEntry[]): Record<string, MoodId> {
  const history: Record<string, MoodId> = {}

  for (const entry of entries) {
    if (!entry.mood) continue
    const date = new Date(entry.date)
    if (Number.isNaN(date.getTime())) continue
    const key = toDateKey(date)
    if (!history[key]) history[key] = entry.mood
  }

  return history
}

export function loadMoodHistory(): LoadResult<Record<string, MoodId>> {
  const storage = getStorage()
  if (!storage) return { ok: false, value: {}, error: STORAGE_UNAVAILABLE }

  try {
    const raw = storage.getItem(STORAGE_KEYS.moods)
    if (raw === null) return { ok: true, value: {} }

    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, value: {}, error: READ_ERROR }
    }

    const history: Record<string, MoodId> = {}
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (isMoodId(value)) history[key] = value
    }
    return { ok: true, value: history }
  } catch {
    return { ok: false, value: {}, error: READ_ERROR }
  }
}

function backupRawValue(storage: Storage, key: string, raw: string): void {
  try {
    storage.setItem(`${key}.backup.${Date.now()}`, raw)
  } catch {
    // A failed backup should never block a new write.
  }
}

function readObjectWithBackup(key: string): Record<string, unknown> {
  const storage = getStorage()
  if (!storage) return {}

  const raw = storage.getItem(key)
  if (raw === null) return {}

  try {
    const parsed: unknown = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>
    }
  } catch {
    // Fall through to keep a backup of the unreadable raw value.
  }

  backupRawValue(storage, key, raw)
  return {}
}

export function saveMoodHistory(history: Record<string, MoodId>): void {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)

  readObjectWithBackup(STORAGE_KEYS.moods)

  try {
    storage.setItem(STORAGE_KEYS.moods, JSON.stringify(history))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
}

export function loadDraft(): DiaryDraft | null {
  const storage = getStorage()
  if (!storage) return null

  try {
    const raw = storage.getItem(STORAGE_KEYS.draft)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const record = parsed as Record<string, unknown>
    if (typeof record.content !== 'string') return null
    return {
      content: record.content,
      updatedAt:
        typeof record.updatedAt === 'string' ? record.updatedAt : new Date().toISOString(),
    }
  } catch {
    return null
  }
}

export function saveDraft(draft: DiaryDraft): void {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)

  try {
    storage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
}

export function clearDraft(): void {
  const storage = getStorage()
  if (!storage) return
  try {
    storage.removeItem(STORAGE_KEYS.draft)
  } catch {
    // Ignore a failed draft cleanup; the saved diary itself is already safe.
  }
}

function isStoredEcho(value: unknown): value is CompanionEcho {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return typeof record.reply === 'string' && record.reply.trim().length > 0
}

export function loadEchoes(): Record<string, CompanionEcho> {
  const storage = getStorage()
  if (!storage) return {}

  try {
    const raw = storage.getItem(STORAGE_KEYS.echoes)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}

    const echoes: Record<string, CompanionEcho> = {}
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!isStoredEcho(value)) continue
      const record = value as unknown as Record<string, unknown>
      const usedMemoryIds = Array.isArray(record.usedMemoryIds)
        ? record.usedMemoryIds
            .filter((item): item is string => typeof item === 'string' && item.length > 0)
            .slice(0, 10)
        : undefined
      echoes[key] = {
        reply: value.reply,
        model: typeof value.model === 'string' ? value.model : '',
        createdAt:
          typeof value.createdAt === 'string'
            ? value.createdAt
            : new Date().toISOString(),
        ...(usedMemoryIds && usedMemoryIds.length > 0 ? { usedMemoryIds } : {}),
      }
    }
    return echoes
  } catch {
    return {}
  }
}

export function saveEcho(entryId: string, echo: CompanionEcho): void {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)

  const existing = readObjectWithBackup(STORAGE_KEYS.echoes)
  const next = { ...existing, [entryId]: echo }

  try {
    storage.setItem(STORAGE_KEYS.echoes, JSON.stringify(next))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
}

/* ---------------------------------------------------------------------------
 * 元信息与版本迁移
 * ------------------------------------------------------------------------- */

function defaultLegacyMeta(): SoulpetMeta {
  return { schemaVersion: 0, lastSeenLevel: 0, celebratedUnlocks: [], createdAt: '', updatedAt: '' }
}

export function createDefaultMeta(now = new Date()): SoulpetMeta {
  const stamp = now.toISOString()
  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    lastSeenLevel: 1,
    celebratedUnlocks: [],
    createdAt: stamp,
    updatedAt: stamp,
  }
}

export function loadMeta(): SoulpetMeta {
  const storage = getStorage()
  if (!storage) return defaultLegacyMeta()

  try {
    const raw = storage.getItem(STORAGE_KEYS.meta)
    if (!raw) return defaultLegacyMeta()
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return defaultLegacyMeta()
    const record = parsed as Record<string, unknown>
    const version = typeof record.schemaVersion === 'number' ? Math.max(0, Math.floor(record.schemaVersion)) : 0
    const lastSeenLevel =
      typeof record.lastSeenLevel === 'number' && Number.isFinite(record.lastSeenLevel)
        ? Math.max(0, Math.floor(record.lastSeenLevel))
        : 0
    const celebratedUnlocks = Array.isArray(record.celebratedUnlocks)
      ? Array.from(new Set(record.celebratedUnlocks.filter(isUnlockId)))
      : []
    const now = new Date().toISOString()
    return {
      schemaVersion: version,
      lastSeenLevel,
      celebratedUnlocks,
      createdAt: typeof record.createdAt === 'string' ? record.createdAt : '',
      updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : now,
    }
  } catch {
    return defaultLegacyMeta()
  }
}

export function saveMeta(meta: SoulpetMeta): void {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)
  try {
    storage.setItem(STORAGE_KEYS.meta, JSON.stringify(meta))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
}

/**
 * 纯函数迁移：旧数据（没有 meta 或版本较低）只补写版本号，
 * 并把 lastSeenLevel 设为当前等级、把已经解锁的动作标记为「展示过」，
 * 避免老用户一打开就弹出历史升级动画或重播早已学会的动作。
 */
export function migrateMeta(
  meta: SoulpetMeta,
  currentLevel: number,
  unlockedIds: readonly UnlockId[] = [],
  now = new Date(),
): { meta: SoulpetMeta; changed: boolean } {
  if (meta.schemaVersion >= STORAGE_SCHEMA_VERSION) {
    return { meta, changed: false }
  }
  const stamp = now.toISOString()
  const safeLevel = Math.max(1, Math.floor(currentLevel) || 1)
  const validUnlocked = unlockedIds.filter(isUnlockId)
  const shouldAlignUnlocks = meta.schemaVersion < 3
  return {
    meta: {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      lastSeenLevel: Math.max(safeLevel, meta.lastSeenLevel || 0),
      celebratedUnlocks: shouldAlignUnlocks
        ? Array.from(new Set([...meta.celebratedUnlocks, ...validUnlocked]))
        : meta.celebratedUnlocks,
      createdAt: meta.createdAt || stamp,
      updatedAt: stamp,
    },
    changed: true,
  }
}

/* ---------------------------------------------------------------------------
 * 情绪解读
 * ------------------------------------------------------------------------- */

function parseMemoryExtractionState(value: unknown): MemoryExtractionState {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { status: 'pending' }
  const record = value as Record<string, unknown>
  const status =
    record.status === 'done' || record.status === 'failed' || record.status === 'pending'
      ? record.status
      : 'pending'
  const extractedAt = typeof record.extractedAt === 'string' ? record.extractedAt : undefined
  const count =
    typeof record.count === 'number' && Number.isFinite(record.count) && record.count >= 0
      ? Math.floor(record.count)
      : undefined
  const message = typeof record.message === 'string' ? record.message : undefined
  return {
    status,
    ...(extractedAt ? { extractedAt } : {}),
    ...(typeof count === 'number' ? { count } : {}),
    ...(message ? { message } : {}),
  }
}

function parseAnalysisRecord(value: unknown): EmotionAnalysisRecord | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const record = value as Record<string, unknown>
  const analysis = parseEmotionAnalysis(record)
  if (!analysis) return null
  return {
    ...analysis,
    model: typeof record.model === 'string' ? record.model : '',
    analyzedAt:
      typeof record.analyzedAt === 'string' && record.analyzedAt
        ? record.analyzedAt
        : new Date().toISOString(),
    memoryExtraction: parseMemoryExtractionState(record.memoryExtraction),
  }
}

export function loadAnalyses(): Record<string, EmotionAnalysisRecord> {
  const storage = getStorage()
  if (!storage) return {}
  try {
    const raw = storage.getItem(STORAGE_KEYS.analyses)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const analyses: Record<string, EmotionAnalysisRecord> = {}
    for (const [entryId, value] of Object.entries(parsed as Record<string, unknown>)) {
      const record = parseAnalysisRecord(value)
      if (record) analyses[entryId] = record
    }
    return analyses
  } catch {
    return {}
  }
}

export function saveAnalysisRecord(entryId: string, record: EmotionAnalysisRecord): void {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)
  const existing = readObjectWithBackup(STORAGE_KEYS.analyses)
  try {
    storage.setItem(STORAGE_KEYS.analyses, JSON.stringify({ ...existing, [entryId]: record }))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
}

function removeKeyFromStoredObject(key: string, id: string): Record<string, unknown> {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)
  const existing = readObjectWithBackup(key)
  if (!(id in existing)) return existing
  const next = { ...existing }
  delete next[id]
  try {
    storage.setItem(key, JSON.stringify(next))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
  return next
}

/* ---------------------------------------------------------------------------
 * 长期记忆
 * ------------------------------------------------------------------------- */

export function loadMemories(): UserMemory[] {
  const storage = getStorage()
  if (!storage) return []
  try {
    const raw = storage.getItem(STORAGE_KEYS.memories)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    const memories: UserMemory[] = []
    const seenIds = new Set<string>()
    for (const item of parsed) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue
      const record = item as Record<string, unknown>
      const content = normalizeMemoryContent(record.content)
      if (!content) continue
      if (!isMemoryCategory(record.category)) continue
      const id = typeof record.id === 'string' && record.id.trim() ? record.id.trim() : ''
      if (!id || seenIds.has(id)) continue
      seenIds.add(id)
      const fallbackStamp = new Date().toISOString()
      memories.push({
        id,
        content: content.slice(0, 80),
        category: record.category,
        importance: clampImportance(record.importance),
        sourceEntryId: typeof record.sourceEntryId === 'string' ? record.sourceEntryId : '',
        createdAt:
          typeof record.createdAt === 'string' && record.createdAt ? record.createdAt : fallbackStamp,
        updatedAt:
          typeof record.updatedAt === 'string' && record.updatedAt
            ? record.updatedAt
            : typeof record.createdAt === 'string' && record.createdAt
              ? record.createdAt
              : fallbackStamp,
      })
    }
    return memories
  } catch {
    return []
  }
}

export function saveMemories(memories: readonly UserMemory[]): void {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)
  try {
    storage.setItem(STORAGE_KEYS.memories, JSON.stringify(memories))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
}

/* ---------------------------------------------------------------------------
 * 宠物行为与宠物状态
 * ------------------------------------------------------------------------- */

export function loadPetBehavior(): PetBehaviorRecord | null {
  const storage = getStorage()
  if (!storage) return null
  try {
    const raw = storage.getItem(STORAGE_KEYS.pet)
    if (!raw) return null
    return parsePetBehavior(JSON.parse(raw))
  } catch {
    return null
  }
}

export function savePetBehavior(pet: PetBehaviorRecord | null): void {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)
  try {
    if (pet === null) storage.removeItem(STORAGE_KEYS.pet)
    else storage.setItem(STORAGE_KEYS.pet, JSON.stringify(pet))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
}

export interface PetStateLoadResult {
  ok: boolean
  value: PetCompanionState | null
  /** 读到的是旧 schema，调用方应把迁移后的状态写回。 */
  migrated: boolean
  error?: string
}

/**
 * 读取新的宠物状态键。
 * - 键不存在：value 为 null，由上层从旧数据推导初始状态；
 * - 内容损坏：保留原始值到一个带时间戳的 backup 键，再返回错误，绝不静默清空；
 * - 旧 schema：返回迁移后的值，migrated=true。
 */
export function loadPetState(now = new Date()): PetStateLoadResult {
  const storage = getStorage()
  if (!storage) {
    return { ok: false, value: null, migrated: false, error: STORAGE_UNAVAILABLE }
  }

  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEYS.petState)
  } catch {
    return { ok: false, value: null, migrated: false, error: READ_ERROR }
  }
  if (raw === null) return { ok: true, value: null, migrated: false }

  try {
    const parsed: unknown = JSON.parse(raw)
    const detailed = parsePetStateDetailed(parsed, now)
    if (!detailed) {
      backupRawValue(storage, STORAGE_KEYS.petState, raw)
      return {
        ok: false,
        value: null,
        migrated: false,
        error: '本机里的宠物状态似乎损坏了。旧内容已另存备份，本次会从日记记录重新恢复。',
      }
    }
    return { ok: true, value: detailed.state, migrated: detailed.migrated }
  } catch {
    backupRawValue(storage, STORAGE_KEYS.petState, raw)
    return {
      ok: false,
      value: null,
      migrated: false,
      error: '本机里的宠物状态似乎损坏了。旧内容已另存备份，本次会从日记记录重新恢复。',
    }
  }
}

export function savePetState(state: PetCompanionState): void {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)
  try {
    storage.setItem(STORAGE_KEYS.petState, JSON.stringify(state))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
}

/* ---------------------------------------------------------------------------
 * 每日一句收藏
 * ------------------------------------------------------------------------- */

/**
 * 读取收藏的句子。收藏保存的是句子快照（正文、作者、出处、类型），
 * 因此内容库以后调整顺序或删改条目，也不会影响已经收下的句子。
 * 非法条目跳过；整段无法解析时先另存备份，返回空列表而不是抛错挡住首页。
 */
export function loadQuoteFavorites(): QuoteFavorite[] {
  const storage = getStorage()
  if (!storage) return []

  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEYS.quoteFavorites)
  } catch {
    return []
  }
  if (!raw) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    backupRawValue(storage, STORAGE_KEYS.quoteFavorites, raw)
    return []
  }
  if (!Array.isArray(parsed)) {
    backupRawValue(storage, STORAGE_KEYS.quoteFavorites, raw)
    return []
  }

  const favorites: QuoteFavorite[] = []
  const seenIds = new Set<string>()
  for (const item of parsed) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const record = item as Record<string, unknown>
    const id = typeof record.id === 'string' ? record.id.trim() : ''
    const text = typeof record.text === 'string' ? record.text.trim() : ''
    const author = typeof record.author === 'string' ? record.author.trim() : ''
    const source = typeof record.source === 'string' ? record.source.trim() : ''
    if (!id || !text || !author || !source) continue
    if (seenIds.has(id) || !isDailyQuoteType(record.type)) continue
    seenIds.add(id)
    favorites.push({
      id,
      text,
      author,
      source,
      type: record.type,
      theme: isDailyQuoteTheme(record.theme) ? record.theme : '生活感悟',
      savedAt: typeof record.savedAt === 'string' ? record.savedAt : '',
      savedDate: typeof record.savedDate === 'string' ? record.savedDate : '',
    })
  }
  return favorites
}

export function saveQuoteFavorites(favorites: readonly QuoteFavorite[]): void {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)
  try {
    storage.setItem(STORAGE_KEYS.quoteFavorites, JSON.stringify(favorites))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
}

/* ---------------------------------------------------------------------------
 * 情绪卡片悬停音乐开关
 * ------------------------------------------------------------------------- */

/**
 * 读取悬停音乐开关：默认开启；只有明确存入 'off' 时才关闭。
 * 存储不可用或值异常时按开启处理，不阻塞页面其它功能。
 */
export function loadMoodMusicEnabled(): boolean {
  try {
    const raw = getStorage()?.getItem(STORAGE_KEYS.moodMusicEnabled)
    return raw !== 'off'
  } catch {
    return true
  }
}

/** 保存悬停音乐开关；写入失败（如隐私模式或配额已满）时返回 false，由调用方忽略。 */
export function saveMoodMusicEnabled(enabled: boolean): boolean {
  try {
    const storage = getStorage()
    if (!storage) return false
    storage.setItem(STORAGE_KEYS.moodMusicEnabled, enabled ? 'on' : 'off')
    return true
  } catch {
    return false
  }
}

/* ---------------------------------------------------------------------------
 * 删除与清空：日记、回信、分析、来源记忆、宠物状态联动
 * ------------------------------------------------------------------------- */

function rawEntryBaseId(record: unknown): string | null {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return null
  const item = record as Record<string, unknown>
  if (typeof item.id === 'string' && item.id.trim()) return item.id.trim()
  const content = typeof item.content === 'string' ? item.content : ''
  if (!content.trim()) return null
  const date = typeof item.date === 'string' ? item.date : ''
  return legacyId(date, content)
}

/** 删除日记条目，同时保留其它旧对象的原始字段；无法解析时拒绝写入以保护旧数据。 */
export function deleteDiaryEntry(entryId: string): DiaryEntry[] {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)
  const raw = storage.getItem(STORAGE_KEYS.diaries)
  if (raw === null) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error(PROTECTED_READ_ERROR)
  }
  if (!Array.isArray(parsed)) throw new Error(PROTECTED_READ_ERROR)

  const usedIds = new Set<string>()
  const kept: unknown[] = []
  for (const item of parsed) {
    const baseId = rawEntryBaseId(item)
    if (!baseId) continue
    let resolved = baseId
    let suffix = 1
    while (usedIds.has(resolved)) {
      resolved = `${baseId}-${suffix}`
      suffix += 1
    }
    usedIds.add(resolved)
    if (resolved !== entryId) kept.push(item)
  }

  try {
    storage.setItem(STORAGE_KEYS.diaries, JSON.stringify(kept))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
  return normalizeDiaryArray(kept)
}

export function deleteMemoryById(memoryId: string): UserMemory[] {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)
  const current = loadMemories()
  const next = current.filter((memory) => memory.id !== memoryId)
  if (next.length !== current.length) saveMemories(next)
  return next
}

export function deleteMemoriesBySource(entryId: string): UserMemory[] {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)
  const current = loadMemories()
  const next = current.filter((memory) => memory.sourceEntryId !== entryId)
  if (next.length !== current.length) saveMemories(next)
  return next
}

export function clearMemoryStorage(): void {
  saveMemories([])
}

export interface PurgeEntryResult {
  entries: DiaryEntry[]
  echoes: Record<string, CompanionEcho>
  analyses: Record<string, EmotionAnalysisRecord>
  memories: UserMemory[]
  pet: PetBehaviorRecord | null
}

/**
 * 删除一篇日记时，一并处理它留下的回信、情绪解读、来源记忆，
 * 以及由它触发的宠物状态，避免留下“幽灵数据”。
 */
export function purgeEntry(entryId: string): PurgeEntryResult {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)

  const entries = deleteDiaryEntry(entryId)
  removeKeyFromStoredObject(STORAGE_KEYS.echoes, entryId)
  removeKeyFromStoredObject(STORAGE_KEYS.analyses, entryId)
  const memories = deleteMemoriesBySource(entryId)

  let pet = loadPetBehavior()
  if (pet && pet.sourceEntryId === entryId) {
    try {
      storage.removeItem(STORAGE_KEYS.pet)
    } catch (error) {
      throw new Error(storageWriteMessage(error), { cause: error })
    }
    pet = null
  }

  return {
    entries,
    echoes: loadEchoes(),
    analyses: loadAnalyses(),
    memories,
    pet,
  }
}

/** 清空全部 SoulPet 本地数据（含草稿、情绪解读、记忆、宠物状态与元信息）。 */
// 注意：所有键都以 soulpet- 开头，所以这里会自动包含 soulpet-pet-state。
export function clearAllLocalData(): number {
  const storage = getStorage()
  if (!storage) throw new Error(STORAGE_UNAVAILABLE)
  const keys: string[] = []
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index)
    if (key && key.startsWith('soulpet-')) keys.push(key)
  }
  for (const key of keys) storage.removeItem(key)
  return keys.length
}
