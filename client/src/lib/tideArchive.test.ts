import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEYS } from '@/lib/storage'
import {
  TIDE_REPLY_STORAGE_KEY,
  formatTideLetterDate,
  formatTideReplyForArchive,
  loadTideArchive,
  removeTideReply,
  saveTideLetter,
  sortTideLetters,
} from '@/lib/tideArchive'
import { createTideReply } from '@/lib/tideReply'
import type { DiaryEntry } from '@/types'

class MemoryStorage {
  private data = new Map<string, string>()

  get length() {
    return this.data.size
  }

  clear() {
    this.data.clear()
  }

  getItem(key: string) {
    const value = this.data.get(key)
    return value === undefined ? null : value
  }

  key(index: number) {
    return Array.from(this.data.keys())[index] ?? null
  }

  removeItem(key: string) {
    this.data.delete(key)
  }

  setItem(key: string, value: string) {
    this.data.set(key, String(value))
  }
}

let storage: MemoryStorage

beforeEach(() => {
  storage = new MemoryStorage()
  vi.stubGlobal('window', { localStorage: storage })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('tideArchive', () => {
  it('在没有信件时返回空列表', () => {
    expect(loadTideArchive()).toEqual({ ok: true, letters: [], error: null })
  })

  it('收好信时写下内容、日期和潮色，并按日期倒序读回', () => {
    const older = new Date(2026, 11, 18, 9, 5)
    const newer = new Date(2026, 11, 19, 21, 30)

    expect(
      saveTideLetter({ content: '  昨天的信  ', mood: '平静', now: older }).ok,
    ).toBe(true)
    expect(saveTideLetter({ content: '今天的信', mood: null, now: newer }).ok).toBe(true)

    const archive = loadTideArchive()
    expect(archive.ok).toBe(true)
    expect(archive.letters.map((entry) => entry.content)).toEqual(['今天的信', '昨天的信'])
    expect(archive.letters[0].date).toBe(newer.toISOString())
    expect(archive.letters[0].mood).toBeNull()
    expect(archive.letters[1].mood).toBe('平静')
    expect(archive.letters[1].date).toBe(older.toISOString())
    expect(archive.letters[0].reply).toBeNull()
  })

  it('收好信时把同一封假回信存进独立新键，不写旧 AI 回信键', () => {
    const now = new Date(2026, 11, 19, 21, 30)
    const content = '今天有点累，但心里安静了一点。'
    const reply = createTideReply({ content, mood: '疲惫', now })
    const saved = saveTideLetter({ content, mood: '疲惫', now, reply })
    expect(saved.ok).toBe(true)
    if (!saved.ok) return

    const storedReplies = JSON.parse(
      storage.getItem(TIDE_REPLY_STORAGE_KEY) ?? '{}',
    ) as Record<string, { reply: string; createdAt: string }>
    expect(storedReplies[saved.entry.id]).toEqual({
      reply: formatTideReplyForArchive(reply),
      createdAt: reply.createdAt,
    })
    expect(storage.getItem(STORAGE_KEYS.echoes)).toBeNull()

    const archive = loadTideArchive()
    expect(archive.letters[0].id).toBe(saved.entry.id)
    expect(archive.letters[0].reply).toBe(formatTideReplyForArchive(reply))
  })

  it('旧 AI 回信与新的假回信按信件 id 对应，没有回信的信保持 null', () => {
    storage.setItem(
      STORAGE_KEYS.diaries,
      JSON.stringify([
        { id: 'old-ai', content: '有 AI 回信的旧信', mood: '平静', date: '2026-12-02T02:00:00.000Z' },
        { id: 'old-silent', content: '有首页假回信的旧信', mood: null, date: '2026-12-01T02:00:00.000Z' },
        { id: 'old-empty', content: '没有回信的旧信', mood: '低落', date: '2026-11-30T02:00:00.000Z' },
      ]),
    )
    storage.setItem(
      STORAGE_KEYS.echoes,
      JSON.stringify({
        'old-ai': {
          reply: '这是当时留下的旧回信。',
          model: 'deepseek-flash',
          createdAt: '2026-12-02T02:00:05.000Z',
        },
      }),
    )
    storage.setItem(
      TIDE_REPLY_STORAGE_KEY,
      JSON.stringify({
        'old-silent': {
          reply: '首页新存下的假回信。',
          createdAt: '2026-12-03T02:00:00.000Z',
        },
      }),
    )

    const archive = loadTideArchive()
    const byId = Object.fromEntries(archive.letters.map((entry) => [entry.id, entry]))
    expect(byId['old-ai'].reply).toBe('这是当时留下的旧回信。')
    expect(byId['old-silent'].reply).toBe('首页新存下的假回信。')
    expect(byId['old-empty'].reply).toBeNull()
  })

  it('删除一份假回信只移除对应信件，其它回信保留', () => {
    storage.setItem(
      TIDE_REPLY_STORAGE_KEY,
      JSON.stringify({
        a: { reply: '甲的回信', createdAt: '2026-12-01T00:00:00.000Z' },
        b: { reply: '乙的回信', createdAt: '2026-12-02T00:00:00.000Z' },
      }),
    )

    removeTideReply('a')

    expect(JSON.parse(storage.getItem(TIDE_REPLY_STORAGE_KEY) ?? '{}')).toEqual({
      b: { reply: '乙的回信', createdAt: '2026-12-02T00:00:00.000Z' },
    })

    removeTideReply('b')
    expect(storage.getItem(TIDE_REPLY_STORAGE_KEY)).toBeNull()
  })

  it('保留 soulpet-diaries 里已有的旧信，不覆盖额外字段', () => {
    const legacy = [
      { id: 'old-1', content: '旧信', mood: '开心', date: '2026-12-01T02:00:00.000Z', keep: true },
    ]
    storage.setItem(STORAGE_KEYS.diaries, JSON.stringify(legacy))

    saveTideLetter({
      content: '新信',
      mood: '疲惫',
      now: new Date('2026-12-19T10:00:00.000Z'),
    })

    const stored = JSON.parse(storage.getItem(STORAGE_KEYS.diaries) ?? '[]') as Array<
      Record<string, unknown>
    >
    expect(stored).toHaveLength(2)
    expect(stored[1]).toMatchObject({ id: 'old-1', content: '旧信', mood: '开心', keep: true })
    expect(loadTideArchive().letters.map((entry) => entry.content)).toEqual(['新信', '旧信'])
  })

  it('拒绝空内容与超长内容，不写入空信', () => {
    expect(saveTideLetter({ content: '   ', mood: '平静' }).ok).toBe(false)
    expect(saveTideLetter({ content: '字'.repeat(2001), mood: '平静' }).ok).toBe(false)
    expect(storage.getItem(STORAGE_KEYS.diaries)).toBeNull()
  })

  it('排序不修改原数组，并把日期无效的旧信放在最后', () => {
    const entries: DiaryEntry[] = [
      { id: 'bad', content: '日期不明', mood: null, date: 'not-a-date' },
      { id: 'old', content: '较早', mood: null, date: '2026-12-01T00:00:00.000Z' },
      { id: 'new', content: '较新', mood: '开心', date: '2026-12-19T00:00:00.000Z' },
    ]
    const snapshot = entries.map((entry) => ({ ...entry }))

    expect(sortTideLetters(entries).map((entry) => entry.id)).toEqual(['new', 'old', 'bad'])
    expect(entries).toEqual(snapshot)
  })

  it('按本地时区显示完整日期与时间', () => {
    const local = new Date(2026, 11, 19, 18, 5)
    expect(formatTideLetterDate(local.toISOString())).toBe('2026年12月19日 18:05')
    expect(formatTideLetterDate('not-a-date')).toBe('日期未知')
  })
})
