import type { DiaryEntry, MoodId } from '@/types'
import type { TideReply } from '@/lib/tideReply'
import {
  MAX_DIARY_CHARS,
  appendDiaryEntry,
  createEntryId,
  deleteDiaryEntry,
  loadDiaries,
  loadEchoes,
  storageWriteMessage,
} from '@/lib/storage'

export const TIDE_ARCHIVE_EMPTY_COPY = '这里还没有信，以后写下的心事会留在这里。'
export const TIDE_ARCHIVE_NO_REPLY_COPY = '这封信当时没有留下回信'
export const TIDE_REPLY_STORAGE_KEY = 'soulpet-tide-replies'

export interface TideArchiveLetter extends DiaryEntry {
  reply: string | null
}

export interface TideArchiveLoadResult {
  ok: boolean
  letters: TideArchiveLetter[]
  error: string | null
}

export interface SaveTideLetterInput {
  content: string
  mood: MoodId | null
  now?: Date
  reply?: TideReply | null
}

interface StoredTideReply {
  reply: string
  createdAt: string
}

export type SaveTideLetterResult =
  | { ok: true; entry: DiaryEntry }
  | { ok: false; message: string }

function letterTime(entry: DiaryEntry): number {
  const time = Date.parse(entry.date)
  return Number.isFinite(time) ? time : Number.NEGATIVE_INFINITY
}

function getReplyStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null
    return window.localStorage
  } catch {
    return null
  }
}

function readTideReplies(storage: Storage): Record<string, StoredTideReply> {
  const raw = storage.getItem(TIDE_REPLY_STORAGE_KEY)
  if (!raw) return {}

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}

    const replies: Record<string, StoredTideReply> = {}
    for (const [entryId, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) continue
      const record = value as Record<string, unknown>
      if (typeof record.reply !== 'string' || !record.reply.trim()) continue
      replies[entryId] = {
        reply: record.reply,
        createdAt: typeof record.createdAt === 'string' ? record.createdAt : '',
      }
    }
    return replies
  } catch {
    return {}
  }
}

/** 把假回信拼成往日来信里可读的完整正文；它只进入独立的新回信键，不写 soulpet-echoes。 */
export function formatTideReplyForArchive(reply: TideReply): string {
  return [...reply.paragraphs, reply.closing, reply.signature]
    .map((part) => part.trim())
    .filter(Boolean)
    .join('\n\n')
}

function saveTideReply(storage: Storage, entryId: string, reply: TideReply): void {
  const existing = readTideReplies(storage)
  const next: Record<string, StoredTideReply> = {
    ...existing,
    [entryId]: {
      reply: formatTideReplyForArchive(reply),
      createdAt: reply.createdAt,
    },
  }

  try {
    storage.setItem(TIDE_REPLY_STORAGE_KEY, JSON.stringify(next))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
}

/** 删除某封信对应的首页假回信，不动其它信件的回信；旧 AI 回信由现有 purgeEntry 处理。 */
export function removeTideReply(entryId: string): void {
  const storage = getReplyStorage()
  if (!storage) return

  const raw = storage.getItem(TIDE_REPLY_STORAGE_KEY)
  if (!raw) return

  const replies = readTideReplies(storage)
  if (!(entryId in replies)) return

  delete replies[entryId]
  try {
    if (Object.keys(replies).length === 0) storage.removeItem(TIDE_REPLY_STORAGE_KEY)
    else storage.setItem(TIDE_REPLY_STORAGE_KEY, JSON.stringify(replies))
  } catch (error) {
    throw new Error(storageWriteMessage(error), { cause: error })
  }
}

/** 按写下时间倒序排列；日期无法解析的旧信放在最后，保持它们原来的相对顺序。 */
export function sortTideLetters(entries: readonly DiaryEntry[]): DiaryEntry[] {
  return [...entries].sort((left, right) => {
    const leftTime = letterTime(left)
    const rightTime = letterTime(right)
    if (leftTime === rightTime) return 0
    return leftTime < rightTime ? 1 : -1
  })
}

/**
 * 读取往日来信：信件来自 soulpet-diaries，回信按 entry.id 对应。
 * 首页假回信读新键 soulpet-tide-replies；旧的 /journal AI 回信只读 soulpet-echoes；
 * 两边都没有就保持 null，由页面如实显示「这封信当时没有留下回信」。
 */
export function loadTideArchive(): TideArchiveLoadResult {
  const loaded = loadDiaries()
  if (!loaded.ok) {
    return { ok: false, letters: [], error: loaded.error }
  }

  const echoes = loadEchoes()
  const storage = getReplyStorage()
  const tideReplies = storage ? readTideReplies(storage) : {}
  const letters = sortTideLetters(loaded.value).map((entry) => ({
    ...entry,
    reply: tideReplies[entry.id]?.reply ?? echoes[entry.id]?.reply ?? null,
  }))

  return { ok: true, letters, error: null }
}

/**
 * 把首页四步里写下的信追加进现有 soulpet-diaries，并把同一封假回信存进独立的新键。
 * 不使用 saveDiary，因此不会触发宠物反应、心情写入或成长值联动；假回信流程也不受影响。
 */
export function saveTideLetter({
  content,
  mood,
  now = new Date(),
  reply = null,
}: SaveTideLetterInput): SaveTideLetterResult {
  const nextContent = content.trim()
  if (!nextContent) {
    return { ok: false, message: '先写下一点今天的心情，再把它收好。' }
  }
  if (nextContent.length > MAX_DIARY_CHARS) {
    return {
      ok: false,
      message: `这封信有点长，请控制在 ${MAX_DIARY_CHARS} 字以内。`,
    }
  }

  const entry: DiaryEntry = {
    id: createEntryId(),
    content: nextContent,
    mood,
    date: now.toISOString(),
  }

  try {
    appendDiaryEntry(entry)
    if (reply) {
      const storage = getReplyStorage()
      if (!storage) {
        throw new Error('这台设备的浏览器暂时不允许使用本地存储，回信没能一起保存。')
      }
      try {
        saveTideReply(storage, entry.id, reply)
      } catch (replyError) {
        // 回信没存上时收回刚追加的信，避免留下“有信却缺回信”的半条记录。
        try {
          deleteDiaryEntry(entry.id)
        } catch {
          // 回滚失败也返回原始写入错误，不伪造保存成功。
        }
        throw replyError
      }
    }
    return { ok: true, entry }
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error && error.message
          ? error.message
          : '这次没有保存成功，请再试一次。',
    }
  }
}

/** 按浏览器本地时区显示完整日期与时间，避免跨年旧信只显示月日造成误读。 */
export function formatTideLetterDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '日期未知'
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
