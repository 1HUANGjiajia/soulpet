import { beforeEach, describe, expect, it } from 'vitest'
import type { CompanionEcho, DiaryEntry, EmotionAnalysisRecord, UserMemory } from '../types'
import {
  MAX_PROMPT_MEMORIES,
  mergeMemoryCandidates,
  memorySimilarity,
  sanitizeMemoryCandidates,
  scoreMemory,
  selectRelevantMemories,
  toMemoryPromptContext,
} from './memory'
import { derivePetBehavior, parsePetBehavior } from './pet'
import {
  COMPANION_UNLOCKS,
  buildCompanionUnlocks,
  buildSharedMilestones,
  countInteractions,
} from './experiences'
import {
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
  appendDiaryEntry,
  clearAllLocalData,
  clearMemoryStorage,
  createDefaultMeta,
  deleteDiaryEntry,
  deleteMemoryById,
  loadAnalyses,
  loadDiaries,
  loadEchoes,
  loadMemories,
  loadMeta,
  loadPetBehavior,
  migrateMeta,
  purgeEntry,
  saveMeta,
  savePetBehavior,
} from './storage'

const NOW = new Date('2026-12-18T10:00:00.000Z')
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000).toISOString()

function memory(partial: Partial<UserMemory> & Pick<UserMemory, 'id' | 'content'>): UserMemory {
  return {
    category: 'concern',
    importance: 4,
    sourceEntryId: 'entry-1',
    createdAt: NOW.toISOString(),
    updatedAt: NOW.toISOString(),
    ...partial,
  }
}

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

beforeEach(() => {
  installStorage()
})

describe('memory merge & normalization', () => {
  it('merges exact duplicates and keeps the original id and source', () => {
    const existing = [
      memory({ id: 'm1', content: '你最近在准备期末考试，尤其担心西方经济学', importance: 3 }),
    ]
    const result = mergeMemoryCandidates(
      existing,
      'entry-2',
      [
        { content: '你最近在准备期末考试，尤其担心西方经济学。', category: 'concern', importance: 5 },
        { content: '你喜欢喝海盐拿铁', category: 'preference', importance: 2 },
      ],
      NOW,
      () => 'new-id',
    )
    expect(result.added).toBe(1)
    expect(result.merged).toBe(1)
    expect(result.memories).toHaveLength(2)
    expect(result.memories[0]).toMatchObject({
      id: 'm1',
      sourceEntryId: 'entry-1',
      importance: 5,
      updatedAt: NOW.toISOString(),
    })
    expect(result.memories[1]).toMatchObject({
      id: 'new-id',
      sourceEntryId: 'entry-2',
      category: 'preference',
      importance: 2,
    })
  })

  it('merges near-duplicates but keeps different facts apart', () => {
    expect(
      memorySimilarity(
        '你最近在准备期末考试，尤其担心西方经济学',
        '你最近在准备期末考试，尤其担心西方经济学考试',
      ),
    ).toBeGreaterThan(0.72)
    expect(
      memorySimilarity('你最近在准备期末考试，尤其担心西方经济学', '你喜欢喝海盐拿铁'),
    ).toBeLessThan(0.2)

    const first = mergeMemoryCandidates([], 'e1', [
      { content: '你最近在准备期末考试，尤其担心西方经济学', category: 'concern', importance: 4 },
      { content: '你最近在准备期末考试，尤其担心西方经济学考试', category: 'concern', importance: 4 },
    ], NOW)
    expect(first.added).toBe(1)
    expect(first.merged).toBe(1)
  })

  it('ignores invalid candidates and dedupes within a batch', () => {
    const candidates = sanitizeMemoryCandidates([
      { content: '  ', category: 'concern', importance: 3 },
      { content: '你正在准备期末考试', category: 'nope', importance: 3 },
      { content: '你正在准备期末考试', category: 'concern', importance: 99 },
      { content: '你正在准备期末考试。', category: 'concern', importance: 2 },
      { content: '你喜欢喝海盐拿铁', category: 'preference', importance: -2 },
      null,
      'text',
    ])
    expect(candidates).toEqual([
      { content: '你正在准备期末考试', category: 'concern', importance: 5 },
      { content: '你喜欢喝海盐拿铁', category: 'preference', importance: 1 },
    ])
  })
})

describe('memory retrieval', () => {
  const examMemory = memory({
    id: 'exam',
    content: '你最近在准备期末考试，尤其担心西方经济学，晚上也睡得不太好',
    category: 'concern',
    importance: 5,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  })
  const latte = memory({
    id: 'latte',
    content: '你喜欢喝海盐拿铁',
    category: 'preference',
    importance: 2,
    sourceEntryId: 'entry-2',
  })
  const cat = memory({
    id: 'cat',
    content: '你养了一只叫团子的橘猫',
    category: 'relationship',
    importance: 4,
    sourceEntryId: 'entry-3',
  })

  it('retrieves the exam concern for the follow-up diary and excludes unrelated memories', () => {
    const selected = selectRelevantMemories(
      [latte, examMemory, cat],
      '今天终于考完了，感觉整个人轻松了不少。',
      NOW,
    )
    expect(selected.map((item) => item.id)).toEqual(['exam'])
  })

  it('never injects irrelevant memories even when they are important', () => {
    const oldLoss = memory({
      id: 'old',
      content: '你和大学室友闹过一次很严重的矛盾',
      category: 'relationship',
      importance: 5,
      sourceEntryId: 'entry-9',
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    })
    const selected = selectRelevantMemories(
      [oldLoss, examMemory],
      '今天下班路上看到一只很可爱的柯基。',
      NOW,
    )
    expect(selected.map((item) => item.id)).toEqual([])
  })

  it('scores recent memories higher than old ones', () => {
    const recent = memory({ id: 'r', content: '你最近在准备期末考试', createdAt: daysAgo(1), updatedAt: daysAgo(1) })
    const old = memory({ id: 'o', content: '你最近在准备期末考试', createdAt: daysAgo(120), updatedAt: daysAgo(120) })
    const now = new Date(NOW)
    expect(scoreMemory(recent, '今天终于考完了', now).total).toBeGreaterThan(
      scoreMemory(old, '今天终于考完了', now).total,
    )
  })

  it('caps injected memories at five and prefers higher scoring ones', () => {
    const many = Array.from({ length: 7 }, (_, index) =>
      memory({
        id: `m${index}`,
        content: `你之前提到过关于考试压力的第${index}件事`,
        importance: index + 1 > 5 ? 5 : index + 1,
        createdAt: daysAgo(index),
        updatedAt: daysAgo(index),
      }),
    )
    const selected = selectRelevantMemories(many, '考试压力好大，担心考不好。', NOW)
    expect(selected).toHaveLength(MAX_PROMPT_MEMORIES)
    // m4 同时具备最高重要度与最近的时间（m5、m6 更旧）。
    expect(selected[0].id).toBe('m4')

    expect(
      toMemoryPromptContext(selected).every(
        (item) => Object.keys(item).sort().join(',') === 'category,content,createdAt,importance',
      ),
    ).toBe(true)
  })
})

describe('pet behavior mapping', () => {
  it('maps each suggested action to a fixed mood, motion message without randomness', () => {
    const a = derivePetBehavior({ suggestedAction: '星光安抚' }, 'entry-1', NOW)
    const b = derivePetBehavior({ suggestedAction: '星光安抚' }, 'entry-1', NOW)
    expect(a).toEqual(b)
    expect(a).toMatchObject({
      action: '星光安抚',
      mood: '平静',
      sourceEntryId: 'entry-1',
      updatedAt: NOW.toISOString(),
    })
    expect(a.message).toContain('星')

    const moods = new Set<string>()
    for (const action of ['开心游动', '靠近陪伴', '安静陪伴', '温柔回应', '活泼互动', '星光安抚'] as const) {
      const behavior = derivePetBehavior({ suggestedAction: action })
      moods.add(`${behavior.action}:${behavior.mood}`)
      expect(behavior.message.length).toBeGreaterThan(8)
    }
    expect(moods.size).toBe(6)
  })

  it('validates stored pet state and falls back to safe defaults', () => {
    expect(parsePetBehavior(null)).toBeNull()
    expect(parsePetBehavior({ action: '翻跟头' })).toBeNull()
    const parsed = parsePetBehavior({ action: '安静陪伴', mood: '乱写', updatedAt: '2026-12-18T09:00:00.000Z' })
    expect(parsed).toMatchObject({ action: '安静陪伴', mood: '疲惫', updatedAt: '2026-12-18T09:00:00.000Z' })
    expect(parsed?.message.length).toBeGreaterThan(5)
  })
})

describe('growth highlights', () => {
  const entry = (id: string, date: string): DiaryEntry => ({ id, content: '今天写了一点。', mood: '平静', date })
  const echo = (createdAt: string): CompanionEcho => ({ reply: '回信', model: 'm', createdAt })

  it('builds milestones purely from real records', () => {
    const empty = buildSharedMilestones({ entries: [], echoes: {}, analyses: {}, memories: [] })
    expect(empty.every((item) => item.achieved === false)).toBe(true)

    const filled = buildSharedMilestones({
      entries: [entry('e2', '2026-12-18T08:00:00.000Z'), entry('e1', '2026-12-17T08:00:00.000Z')],
      echoes: { e1: echo('2026-12-17T09:00:00.000Z') },
      analyses: {
        e1: {
          primaryEmotion: '平静',
          secondaryEmotions: [],
          emotionIntensity: 2,
          emotionReason: '',
          companionshipNeed: '陪伴',
          suggestedAction: '安静陪伴',
          responseStyle: '温柔安静',
          model: 'm',
          analyzedAt: '2026-12-17T08:30:00.000Z',
          memoryExtraction: { status: 'done' },
        } satisfies EmotionAnalysisRecord,
      },
      memories: [memory({ id: 'm1', content: '你最近在准备期末考试', createdAt: '2026-12-17T08:31:00.000Z' })],
    })
    const achieved = filled.filter((item) => item.achieved).map((item) => item.id)
    expect(achieved).toEqual(['first-letter', 'first-reading', 'first-memory', 'first-echo'])
    expect(filled.find((item) => item.id === 'first-letter')?.achievedAt).toBe('2026-12-17T08:00:00.000Z')
    expect(filled.find((item) => item.id === 'five-letters')?.achieved).toBe(false)
    expect(filled.find((item) => item.id === 'ten-memories')?.achieved).toBe(false)
  })

  it('unlocks companion actions by interaction count and never punishes gaps', () => {
    expect(buildCompanionUnlocks(0).filter((item) => item.unlocked).map((item) => item.id)).toEqual(['bubbles'])
    expect(buildCompanionUnlocks(3).filter((item) => item.unlocked).map((item) => item.id)).toEqual([
      'bubbles',
      'near',
      'leap',
    ])
    expect(buildCompanionUnlocks(100).every((item) => item.unlocked)).toBe(true)
    expect(COMPANION_UNLOCKS[COMPANION_UNLOCKS.length - 1].requiredInteractions).toBe(10)

    const interactions = countInteractions({
      entries: [entry('e1', NOW.toISOString())],
      echoes: { e1: echo(NOW.toISOString()) },
      memories: [memory({ id: 'm1', content: '你最近在准备期末考试' })],
    })
    expect(interactions).toBe(3)
  })
})

describe('storage compatibility, migration and deletion', () => {
  it('migrates old data without touching existing diaries, moods or echoes', () => {
    const legacy = installStorage({
      [STORAGE_KEYS.diaries]: JSON.stringify([
        { content: '旧版本没有 id 的日记', mood: '平静', date: '2026-12-10T10:00:00.000Z', extra: 'keep' },
      ]),
      [STORAGE_KEYS.moods]: JSON.stringify({ '2026-12-10': '平静' }),
      [STORAGE_KEYS.echoes]: JSON.stringify({
        'legacy-x': { reply: '旧回信', model: 'm', createdAt: '2026-12-10T11:00:00.000Z' },
      }),
    })

    const diaries = loadDiaries()
    expect(diaries.ok).toBe(true)
    expect(diaries.value).toHaveLength(1)
    expect(diaries.value[0].content).toBe('旧版本没有 id 的日记')
    expect(diaries.value[0].id.startsWith('legacy-')).toBe(true)

    const echoes = loadEchoes()
    expect(Object.values(echoes)[0].reply).toBe('旧回信')

    const oldMeta = loadMeta()
    expect(oldMeta.schemaVersion).toBe(0)
    expect(oldMeta.lastSeenLevel).toBe(0)

    const migrated = migrateMeta(oldMeta, 3, ['bubbles', 'near'], NOW)
    expect(migrated.changed).toBe(true)
    expect(migrated.meta).toMatchObject({
      schemaVersion: STORAGE_SCHEMA_VERSION,
      lastSeenLevel: 3,
      // 老用户已经会用的动作直接标记为展示过，避免一打开就重播首次动效。
      celebratedUnlocks: ['bubbles', 'near'],
      updatedAt: NOW.toISOString(),
    })
    expect(migrateMeta(migrated.meta, 3, ['bubbles', 'near', 'leap'], NOW).changed).toBe(false)

    saveMeta(migrated.meta)
    expect(loadMeta()).toMatchObject({
      schemaVersion: STORAGE_SCHEMA_VERSION,
      lastSeenLevel: 3,
      celebratedUnlocks: ['bubbles', 'near'],
    })
    expect(legacy.getItem(STORAGE_KEYS.diaries)).toContain('keep')
  })

  it('round-trips analyses, memories and pet state and tolerates corrupt entries', () => {
    const record: EmotionAnalysisRecord = {
      primaryEmotion: '焦虑',
      secondaryEmotions: ['担忧'],
      emotionIntensity: 4,
      emotionReason: '担心考试',
      companionshipNeed: '安慰',
      suggestedAction: '温柔回应',
      responseStyle: '温柔安静',
      model: 'deepseek-flash',
      analyzedAt: NOW.toISOString(),
      memoryExtraction: { status: 'done', extractedAt: NOW.toISOString(), count: 1 },
    }
    const savedAnalyses = {
      e1: record,
      e2: { primaryEmotion: '不存在', emotionIntensity: 99 },
    }
    const savedMemories = [
      { id: 'm1', content: '你最近在准备期末考试', category: 'concern', importance: 5, sourceEntryId: 'e1', createdAt: NOW.toISOString(), updatedAt: NOW.toISOString() },
      { id: 'm2', content: '', category: 'concern', importance: 3, sourceEntryId: 'e1' },
      { id: 'm3', content: '错误分类', category: 'nope', importance: 3, sourceEntryId: 'e1' },
      { id: 'm1', content: '重复 id', category: 'concern', importance: 3, sourceEntryId: 'e1' },
    ]
    installStorage({
      [STORAGE_KEYS.analyses]: JSON.stringify(savedAnalyses),
      [STORAGE_KEYS.memories]: JSON.stringify(savedMemories),
      [STORAGE_KEYS.pet]: JSON.stringify({ action: '星光安抚', mood: '平静', message: '陪你', updatedAt: NOW.toISOString() }),
    })

    expect(loadAnalyses()).toEqual({ e1: record })
    expect(loadMemories()).toHaveLength(1)
    expect(loadMemories()[0]).toMatchObject({ id: 'm1', content: '你最近在准备期末考试' })
    expect(loadPetBehavior()).toMatchObject({ action: '星光安抚', mood: '平静' })

    savePetBehavior(null)
    expect(loadPetBehavior()).toBeNull()
  })

  it('purges a diary together with its echo, analysis, source memories and pet state', () => {
    const entries = [
      { id: 'e1', content: '第一篇', mood: '焦虑', date: '2026-12-17T08:00:00.000Z', extraRaw: true },
      { id: 'e2', content: '第二篇', mood: '开心', date: '2026-12-18T08:00:00.000Z' },
    ]
    installStorage({
      [STORAGE_KEYS.diaries]: JSON.stringify(entries),
      [STORAGE_KEYS.echoes]: JSON.stringify({
        e1: { reply: '回信一', model: 'm', createdAt: NOW.toISOString() },
        e2: { reply: '回信二', model: 'm', createdAt: NOW.toISOString() },
      }),
      [STORAGE_KEYS.analyses]: JSON.stringify({ e1: { primaryEmotion: '焦虑' }, e2: { primaryEmotion: '开心' } }),
      [STORAGE_KEYS.memories]: JSON.stringify([
        memory({ id: 'm1', content: '你最近在准备期末考试', sourceEntryId: 'e1' }),
        memory({ id: 'm2', content: '你喜欢喝海盐拿铁', sourceEntryId: 'e2' }),
      ]),
      [STORAGE_KEYS.pet]: JSON.stringify({
        action: '温柔回应',
        mood: '平静',
        message: '陪你',
        updatedAt: NOW.toISOString(),
        sourceEntryId: 'e1',
      }),
    })

    const result = purgeEntry('e1')
    expect(result.entries.map((item) => item.id)).toEqual(['e2'])
    expect(Object.keys(result.echoes)).toEqual(['e2'])
    expect(result.memories.map((item) => item.id)).toEqual(['m2'])
    expect(result.pet).toBeNull()
    expect(loadAnalyses()).toEqual({})
    expect(loadPetBehavior()).toBeNull()

    // e2's pet state stays when an unrelated entry is purged.
    installStorage({
      [STORAGE_KEYS.diaries]: JSON.stringify(entries),
      [STORAGE_KEYS.pet]: JSON.stringify({
        action: '开心游动',
        mood: '开心',
        message: '开心',
        updatedAt: NOW.toISOString(),
        sourceEntryId: 'e2',
      }),
    })
    expect(purgeEntry('e1').pet).toMatchObject({ action: '开心游动', sourceEntryId: 'e2' })
  })

  it('deletes single memories, clears all memories and clears every soulpet key', () => {
    installStorage({
      [STORAGE_KEYS.memories]: JSON.stringify([
        memory({ id: 'm1', content: '你最近在准备期末考试' }),
        memory({ id: 'm2', content: '你喜欢喝海盐拿铁' }),
      ]),
      [STORAGE_KEYS.diaries]: JSON.stringify([{ id: 'e1', content: '第一篇', mood: '平静', date: NOW.toISOString() }]),
      [STORAGE_KEYS.echoes]: '{}',
      [STORAGE_KEYS.draft]: JSON.stringify({ content: '草稿', updatedAt: NOW.toISOString() }),
      'soulpet-echoes.backup.123': 'old',
      'unrelated-key': 'keep',
    })

    expect(deleteMemoryById('m1').map((item) => item.id)).toEqual(['m2'])
    clearMemoryStorage()
    expect(loadMemories()).toEqual([])

    const removed = clearAllLocalData()
    expect(removed).toBeGreaterThanOrEqual(4)
    const storage = (globalThis as unknown as { window: { localStorage: FakeStorage } }).window.localStorage
    expect(storage.getItem(STORAGE_KEYS.diaries)).toBeNull()
    expect(storage.getItem(STORAGE_KEYS.draft)).toBeNull()
    expect(storage.getItem('soulpet-echoes.backup.123')).toBeNull()
    expect(storage.getItem('unrelated-key')).toBe('keep')
  })

  it('appendDiaryEntry and deleteDiaryEntry preserve unrelated raw fields', () => {
    installStorage({
      [STORAGE_KEYS.diaries]: JSON.stringify([
        { content: '旧日记', mood: '平静', date: '2026-12-10T10:00:00.000Z', extra: 'keep' },
      ]),
    })
    const next = appendDiaryEntry({
      id: 'new-entry',
      content: '新日记',
      mood: '开心',
      date: NOW.toISOString(),
    })
    expect(next.map((item) => item.id)).toEqual(['new-entry', next[1].id])
    expect(next[1].content).toBe('旧日记')

    const legacyIdToDelete = next[1].id
    const remaining = deleteDiaryEntry('new-entry')
    expect(remaining.map((item) => item.id)).toEqual([legacyIdToDelete])
    const storage = (globalThis as unknown as { window: { localStorage: FakeStorage } }).window.localStorage
    expect(storage.getItem(STORAGE_KEYS.diaries)).toContain('"extra":"keep"')
  })
})

describe('meta defaults', () => {
  it('creates schema v3 meta with level 1 and no celebrated unlocks', () => {
    expect(createDefaultMeta(NOW)).toEqual({
      schemaVersion: STORAGE_SCHEMA_VERSION,
      lastSeenLevel: 1,
      celebratedUnlocks: [],
      createdAt: NOW.toISOString(),
      updatedAt: NOW.toISOString(),
    })
  })

  it('launders celebrated unlock ids when loading meta', () => {
    installStorage({
      [STORAGE_KEYS.meta]: JSON.stringify({
        schemaVersion: STORAGE_SCHEMA_VERSION,
        lastSeenLevel: 2,
        celebratedUnlocks: ['bubbles', 'bubbles', 'not-a-real-unlock', 42],
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
      }),
    })
    expect(loadMeta().celebratedUnlocks).toEqual(['bubbles'])
  })
})
