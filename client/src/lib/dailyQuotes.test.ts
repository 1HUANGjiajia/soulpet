import { beforeEach, describe, expect, it } from 'vitest'
import type { QuoteFavorite } from '../types'
import {
  DAILY_QUOTES,
  DAILY_QUOTE_THEMES,
  DAILY_QUOTE_TYPES,
  formatQuoteSavedDate,
  getDailyQuote,
  localDayNumber,
  msUntilNextLocalMidnight,
  quoteIndexForDate,
  quoteRotationStride,
} from './dailyQuotes'
import {
  STORAGE_KEYS,
  clearAllLocalData,
  loadDiaries,
  loadQuoteFavorites,
  saveQuoteFavorites,
} from './storage'

class FakeStorage implements Storage {
  private store = new Map<string, string>()

  constructor(initial: Record<string, string> = {}) {
    for (const [key, value] of Object.entries(initial)) this.store.set(key, value)
  }

  get length() {
    return this.store.size
  }

  clear() {
    this.store.clear()
  }

  getItem(key: string) {
    return this.store.has(key) ? (this.store.get(key) as string) : null
  }

  key(index: number) {
    return Array.from(this.store.keys())[index] ?? null
  }

  removeItem(key: string) {
    this.store.delete(key)
  }

  setItem(key: string, value: string) {
    this.store.set(key, String(value))
  }
}

function installStorage(initial?: Record<string, string>): FakeStorage {
  const storage = new FakeStorage(initial)
  ;(globalThis as unknown as { window?: unknown }).window = { localStorage: storage }
  return storage
}

function favorite(partial: Partial<QuoteFavorite> = {}): QuoteFavorite {
  return {
    id: 'm-07',
    text: '大人者，不失其赤子之心者也。',
    author: '孟子',
    source: '《孟子·离娄下》',
    type: '名人名言',
    theme: '情绪疗愈与自我接纳',
    savedAt: '2026-12-20T01:00:00.000Z',
    savedDate: '2026-12-20',
    ...partial,
  }
}

beforeEach(() => {
  installStorage()
})

describe('每日一句内容库', () => {
  it('三类各 12 条、六类主题各 6 条，且每类主题都有三种类型', () => {
    expect(DAILY_QUOTES).toHaveLength(36)
    expect(new Set(DAILY_QUOTES.map((quote) => quote.id)).size).toBe(DAILY_QUOTES.length)
    expect(new Set(DAILY_QUOTES.map((quote) => quote.text)).size).toBe(DAILY_QUOTES.length)

    for (const type of DAILY_QUOTE_TYPES) {
      expect(DAILY_QUOTES.filter((quote) => quote.type === type)).toHaveLength(12)
    }
    for (const theme of DAILY_QUOTE_THEMES) {
      const inTheme = DAILY_QUOTES.filter((quote) => quote.theme === theme)
      expect(inTheme).toHaveLength(6)
      expect(new Set(inTheme.map((quote) => quote.type))).toEqual(new Set(DAILY_QUOTE_TYPES))
    }
    for (const quote of DAILY_QUOTES) {
      expect(quote.text.trim().length).toBeGreaterThan(6)
      expect(quote.author.trim().length).toBeGreaterThan(0)
      expect(quote.source.trim().length).toBeGreaterThan(0)
    }
  })

  it('棉花糖寄语都署名棉花糖，翻译作品注明译者和原文归属', () => {
    const whale = DAILY_QUOTES.filter((quote) => quote.type === '棉花糖寄语')
    expect(whale.every((quote) => quote.author === '棉花糖')).toBe(true)
    expect(whale.every((quote) => quote.source.includes('原创寄语'))).toBe(true)

    const tagore = DAILY_QUOTES.find((quote) => quote.id === 'l-01')
    expect(tagore?.source).toContain('郑振铎译')
    const camus = DAILY_QUOTES.find((quote) => quote.id === 'm-08')
    expect(camus?.source).toContain('编者译')
  })
})

describe('每日一句日期选择', () => {
  it('同一个本地日期无论早晚都返回同一句', () => {
    const morning = new Date(2026, 11, 20, 6, 30, 0)
    const noon = new Date(2026, 11, 20, 12, 0, 0)
    const night = new Date(2026, 11, 20, 23, 59, 59)

    expect(localDayNumber(morning)).toBe(localDayNumber(night))
    expect(getDailyQuote(morning)).toEqual(getDailyQuote(noon))
    expect(getDailyQuote(noon)).toEqual(getDailyQuote(night))
    expect(quoteIndexForDate(morning)).toBe(quoteIndexForDate(night))
  })

  it('跨过本地零点后换一句，并且连续 36 天不重不漏', () => {
    const beforeMidnight = new Date(2026, 11, 20, 23, 59, 59)
    const afterMidnight = new Date(2026, 11, 21, 0, 0, 1)
    expect(getDailyQuote(beforeMidnight).id).not.toBe(getDailyQuote(afterMidnight).id)

    const seen = new Set<string>()
    for (let offset = 0; offset < DAILY_QUOTES.length; offset += 1) {
      const day = new Date(2026, 11, 20 + offset, 10, 0, 0)
      seen.add(getDailyQuote(day).id)
    }
    expect(seen.size).toBe(DAILY_QUOTES.length)
  })

  it('轮转步长与内容库长度互质，改变长度也不会越界', () => {
    for (let length = 2; length <= 60; length += 1) {
      const stride = quoteRotationStride(length)
      let a = stride
      let b = length
      while (b !== 0) {
        const remainder = a % b
        a = b
        b = remainder
      }
      expect(a).toBe(1)
    }
    expect(quoteRotationStride(1)).toBe(0)

    const day = new Date(2026, 11, 20, 10, 0, 0)
    for (const length of [1, 2, 5, 17, 36, 41]) {
      const index = quoteIndexForDate(day, length)
      expect(index).toBeGreaterThanOrEqual(0)
      expect(index).toBeLessThan(length)
    }
    expect(getDailyQuote(day, [DAILY_QUOTES[0]])).toEqual(DAILY_QUOTES[0])
  })

  it('计算到下一个本地零点的毫秒数', () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 11, 20, 23, 59, 30, 0))).toBe(30_000)
    expect(msUntilNextLocalMidnight(new Date(2026, 11, 20, 0, 0, 0, 0))).toBe(24 * 60 * 60 * 1000)
    expect(msUntilNextLocalMidnight(new Date(2026, 11, 20, 12, 0, 0, 0))).toBe(12 * 60 * 60 * 1000)
  })

  it('格式化收藏日期', () => {
    expect(formatQuoteSavedDate('2026-12-20')).toBe('12月20日')
    expect(formatQuoteSavedDate('2027-01-03')).toBe('1月3日')
    expect(formatQuoteSavedDate('')).toBe('')
    expect(formatQuoteSavedDate('not-a-date')).toBe('')
  })
})

describe('每日一句收藏存储', () => {
  it('按原顺序读写完整快照，刷新后不丢字段', () => {
    const first = favorite({
      id: 'l-02',
      text: '回首向来萧瑟处，归去，也无风雨也无晴。',
      author: '苏轼',
      source: '《定风波·莫听穿林打叶声》',
      type: '文学摘录',
      theme: '情绪疗愈与自我接纳',
      savedAt: '2026-12-20T02:00:00.000Z',
    })
    const second = favorite({ savedAt: '2026-12-19T02:00:00.000Z', savedDate: '2026-12-19' })
    saveQuoteFavorites([first, second])

    expect(STORAGE_KEYS.quoteFavorites).toBe('soulpet-quote-favorites')
    expect(loadQuoteFavorites()).toEqual([first, second])
    const raw = window.localStorage.getItem(STORAGE_KEYS.quoteFavorites)
    expect(JSON.parse(raw ?? '[]')).toEqual([first, second])
  })

  it('跳过缺字段、重复 id 与未知类型，不让坏条目拖垮整份收藏', () => {
    installStorage({
      [STORAGE_KEYS.quoteFavorites]: JSON.stringify([
        favorite(),
        favorite({ id: 'bad-type', type: '假名言' as QuoteFavorite['type'] }),
        { id: 'no-text', text: '', author: '某人', source: '某处', type: '名人名言' },
        { id: 'no-source', text: '一句没有出处的话。', author: '某人', type: '文学摘录' },
        favorite({
          id: 'l-02',
          text: '回首向来萧瑟处，归去，也无风雨也无晴。',
          author: '苏轼',
          source: '《定风波》',
          theme: '未知主题' as QuoteFavorite['theme'],
        }),
      ]),
    })

    const loaded = loadQuoteFavorites()
    expect(loaded.map((item) => item.id)).toEqual(['m-07', 'l-02'])
    expect(loaded[1].theme).toBe('生活感悟')
  })

  it('整段无法解析时另存备份并返回空列表', () => {
    const storage = installStorage({ [STORAGE_KEYS.quoteFavorites]: '{not-json' })
    expect(loadQuoteFavorites()).toEqual([])
    const backupKey = Array.from({ length: storage.length }, (_, index) => storage.key(index)).find(
      (key) => key?.startsWith(`${STORAGE_KEYS.quoteFavorites}.backup.`),
    )
    expect(backupKey).toBeTruthy()
    expect(storage.getItem(backupKey as string)).toBe('{not-json')
  })

  it('写入收藏不触碰日记等旧数据，清空本机数据时一并清掉收藏', () => {
    const diaryRaw = JSON.stringify([
      { id: 'd1', content: '今天风很轻。', mood: '平静', date: '2026-12-20T09:00:00.000Z', extra: 'keep' },
    ])
    installStorage({
      [STORAGE_KEYS.diaries]: diaryRaw,
      [STORAGE_KEYS.meta]: JSON.stringify({ schemaVersion: 4, lastSeenLevel: 2, celebratedUnlocks: [] }),
    })

    saveQuoteFavorites([favorite()])
    expect(loadDiaries().value).toHaveLength(1)
    expect(window.localStorage.getItem(STORAGE_KEYS.diaries)).toBe(diaryRaw)
    expect(window.localStorage.getItem(STORAGE_KEYS.meta)).toContain('"schemaVersion":4')

    const removed = clearAllLocalData()
    expect(removed).toBeGreaterThanOrEqual(2)
    expect(loadQuoteFavorites()).toEqual([])
    expect(loadDiaries().value).toEqual([])
  })
})
