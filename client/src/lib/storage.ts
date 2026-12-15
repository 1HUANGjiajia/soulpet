import type { CompanionEcho, DiaryDraft, DiaryEntry, MoodId } from '../types'
import { toDateKey } from './date'
import { isMoodId } from './moods'

export const STORAGE_KEYS = {
  diaries: 'soulpet-diaries',
  moods: 'soulpet-moods',
  draft: 'soulpet-diary-draft',
  echoes: 'soulpet-echoes',
} as const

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

  try {
    storage.setItem(`${key}.backup.${Date.now()}`, raw)
  } catch {
    // A failed backup should never block a new write.
  }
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
      echoes[key] = {
        reply: value.reply,
        model: typeof value.model === 'string' ? value.model : '',
        createdAt:
          typeof value.createdAt === 'string'
            ? value.createdAt
            : new Date().toISOString(),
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
