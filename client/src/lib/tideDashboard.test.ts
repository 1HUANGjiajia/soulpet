import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toDateKey } from '@/lib/date'
import { STORAGE_KEYS } from '@/lib/storage'
import { buildTideDashboard, loadTideDashboard } from '@/lib/tideDashboard'
import type { DiaryEntry, MoodId } from '@/types'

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

const NOW = new Date(2026, 11, 19, 15, 0)

beforeEach(() => {
  storage = new MemoryStorage()
  vi.stubGlobal('window', { localStorage: storage })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function entry(id: string, date: Date | string, mood: MoodId | null): DiaryEntry {
  return {
    id,
    content: `信件 ${id}`,
    mood,
    date: typeof date === 'string' ? date : date.toISOString(),
  }
}

describe('tideDashboard', () => {
  it('固定返回从今天往前推的 7 个自然日，没有数据时保持 0', () => {
    const data = buildTideDashboard([], NOW)
    const expectedKeys = Array.from({ length: 7 }, (_, index) =>
      toDateKey(new Date(2026, 11, 13 + index)),
    )

    expect(data.days).toHaveLength(7)
    expect(data.days.map((day) => day.key)).toEqual(expectedKeys)
    expect(data.days[0]).toMatchObject({
      dateLabel: '12/13',
      fullDateLabel: '12月13日',
      count: 0,
      barPercent: 0,
      isToday: false,
    })
    expect(data.days[6].isToday).toBe(true)
    expect(data.total).toBe(0)
    expect(data.activeDays).toBe(0)
    expect(data.moodlessCount).toBe(0)
    expect(data.rangeLabel).toBe('12月13日 — 12月19日')
    for (const count of Object.values(data.moodCounts)) expect(count).toBe(0)
  })

  it('按本地日期归入 7 天范围，忽略窗外与无效日期的信', () => {
    const data = buildTideDashboard(
      [
        entry('first', new Date(2026, 11, 13, 0, 5), '开心'),
        entry('mid', new Date(2026, 11, 15, 23, 59), '平静'),
        entry('today-a', new Date(2026, 11, 19, 9, 0), '开心'),
        entry('today-b', new Date(2026, 11, 19, 10, 0), '开心'),
        entry('too-old', new Date(2026, 11, 12, 23, 59), '开心'),
        entry('future', new Date(2026, 11, 20, 0, 1), '平静'),
        entry('bad-date', 'not-a-date', '低落'),
      ],
      NOW,
    )

    expect(data.total).toBe(4)
    expect(data.activeDays).toBe(3)
    expect(data.days.map((day) => day.count)).toEqual([1, 0, 1, 0, 0, 0, 2])
    expect(data.days.map((day) => day.barPercent)).toEqual([50, 0, 50, 0, 0, 0, 100])
    expect(data.moodCounts).toEqual({
      开心: 3,
      平静: 1,
      疲惫: 0,
      低落: 0,
      烦躁: 0,
    })
    expect(data.moodlessCount).toBe(0)
  })

  it('缺少或不合法的情绪归入未落笔 / 未记录，但仍是有效信件', () => {
    const data = buildTideDashboard(
      [
        entry('null-mood', new Date(2026, 11, 19, 8, 0), null),
        entry('bad-mood', new Date(2026, 11, 18, 8, 0), '焦虑' as MoodId),
        {
          ...entry('missing-mood', new Date(2026, 11, 17, 8, 0), null),
          mood: undefined as unknown as MoodId,
        },
      ],
      NOW,
    )

    expect(data.total).toBe(3)
    expect(data.activeDays).toBe(3)
    expect(data.moodlessCount).toBe(3)
    expect(data.days.map((day) => day.count)).toEqual([0, 0, 0, 0, 1, 1, 1])
    for (const count of Object.values(data.moodCounts)) expect(count).toBe(0)
  })

  it('从现有 soulpet-diaries 读取，兼容缺少 id / mood 的旧信与坏日期', () => {
    storage.setItem(
      STORAGE_KEYS.diaries,
      JSON.stringify([
        {
          content: '缺少 id 和 mood 的旧信',
          date: new Date(2026, 11, 19, 9, 0).toISOString(),
        },
        { id: 'outside', content: '七天前', mood: '低落', date: new Date(2026, 11, 12, 23, 0).toISOString() },
        { id: 'bad-date', content: '坏日期', mood: '开心', date: 'bad-date' },
      ]),
    )

    const loaded = loadTideDashboard(NOW)
    expect(loaded.ok).toBe(true)
    expect(loaded.data?.total).toBe(1)
    expect(loaded.data?.activeDays).toBe(1)
    expect(loaded.data?.moodlessCount).toBe(1)
    expect(loaded.data?.days[6].count).toBe(1)
    expect(loaded.data?.moodCounts['低落']).toBe(0)
  })

  it('本地数据损坏时返回读取错误，不抛异常', () => {
    storage.setItem(STORAGE_KEYS.diaries, 'not-json')

    const loaded = loadTideDashboard(NOW)
    expect(loaded.ok).toBe(false)
    expect(loaded.data).toBeNull()
    expect(loaded.error).toBeTruthy()
  })
})
