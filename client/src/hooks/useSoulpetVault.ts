import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  CompanionEcho,
  DiaryEntry,
  EmotionAnalysisRecord,
  GrowthSummary,
  MemoryCandidate,
  MemoryExtractionState,
  MoodId,
  PetBehavior,
  SoulpetMeta,
  UserMemory,
} from '../types'
import { buildGrowthSummary } from '../lib/growth'
import { isMoodId } from '../lib/moods'
import { derivePetBehavior } from '../lib/pet'
import { buildCompanionUnlocks, countInteractions } from '../lib/experiences'
import { mergeMemoryCandidates } from '../lib/memory'
import {
  MAX_DIARY_CHARS,
  STORAGE_SCHEMA_VERSION,
  appendDiaryEntry,
  clearAllLocalData,
  clearMemoryStorage,
  createDefaultMeta,
  createEntryId,
  deleteMemoryById,
  deriveMoodHistoryFromEntries,
  loadAnalyses,
  loadDiaries,
  loadEchoes,
  loadMemories,
  loadMeta,
  loadMoodHistory,
  loadPetBehavior,
  migrateMeta,
  purgeEntry,
  saveAnalysisRecord,
  saveEcho,
  saveMemories,
  saveMeta,
  saveMoodHistory,
  savePetBehavior,
} from '../lib/storage'
import { todayKey } from '../lib/date'

interface LevelUpState {
  from: number
  to: number
}

interface VaultState {
  entries: DiaryEntry[]
  savedMoods: Record<string, MoodId>
  moodHistory: Record<string, MoodId>
  echoes: Record<string, CompanionEcho>
  analyses: Record<string, EmotionAnalysisRecord>
  memories: UserMemory[]
  pet: PetBehavior | null
  meta: SoulpetMeta
  diariesReadable: boolean
  diaryError: string | null
  warning: string | null
  levelUp: LevelUpState | null
}

export type SaveDiaryResult =
  | { ok: true; entry: DiaryEntry }
  | { ok: false; message: string }

export type ActionResult = { ok: true } | { ok: false; message: string }

export type MemoryExtractionResult =
  | { ok: true; added: number; merged: number }
  | { ok: false; message: string }

function loadVault(): VaultState {
  const diaries = loadDiaries()
  const storedMoods = loadMoodHistory()
  const derivedMoods = diaries.ok ? deriveMoodHistoryFromEntries(diaries.value) : {}
  const warnings = [diaries.ok ? null : diaries.error, storedMoods.ok ? null : storedMoods.error].filter(
    (item): item is string => Boolean(item),
  )

  const entries = diaries.value
  const moodHistory: Record<string, MoodId> = {
    ...derivedMoods,
    ...storedMoods.value,
  }

  // 迁移旧数据：只补写版本号、lastSeenLevel 与已解锁动作，不触碰原有的日记 / 心情 / 回信。
  const growth = buildGrowthSummary(entries, moodHistory)
  const echoes = loadEchoes()
  const memories = loadMemories()
  const storedUnlocks = buildCompanionUnlocks(
    countInteractions({ entries, echoes, memories }),
  )
  const migrated = migrateMeta(
    loadMeta(),
    growth.level,
    storedUnlocks.filter((unlock) => unlock.unlocked).map((unlock) => unlock.id),
  )
  if (migrated.changed) {
    try {
      saveMeta(migrated.meta)
    } catch {
      // 元信息写入失败不影响本次读取；下次打开会再尝试迁移。
    }
  }

  return {
    entries,
    savedMoods: storedMoods.value,
    moodHistory,
    echoes,
    analyses: loadAnalyses(),
    memories,
    pet: loadPetBehavior(),
    meta: migrated.meta,
    diariesReadable: diaries.ok,
    diaryError: diaries.ok ? null : diaries.error,
    warning: warnings.length > 0 ? Array.from(new Set(warnings)).join(' ') : null,
    levelUp: null,
  }
}

function messageFromError(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

export function useSoulpetVault() {
  const [state, setState] = useState<VaultState>(loadVault)
  // 所有写入都通过 commit 同步更新 ref，保证连续 await 的回调总能读到最新数据。
  const stateRef = useRef(state)

  const commit = useCallback((next: VaultState) => {
    stateRef.current = next
    setState(next)
  }, [])

  const dateKey = todayKey()
  const todayMood = state.moodHistory[dateKey] ?? null

  const growth: GrowthSummary = useMemo(
    () => buildGrowthSummary(state.entries, state.moodHistory),
    [state.entries, state.moodHistory],
  )

  // 学会的陪伴动作统一在这里算一次，首页 / 回信 / 成长页共用同一份结果。
  const interactions = useMemo(
    () =>
      countInteractions({
        entries: state.entries,
        echoes: state.echoes,
        memories: state.memories,
      }),
    [state.entries, state.echoes, state.memories],
  )
  const unlocks = useMemo(() => buildCompanionUnlocks(interactions), [interactions])
  const unlockedActions = useMemo(
    () => unlocks.filter((unlock) => unlock.unlocked).map((unlock) => unlock.id),
    [unlocks],
  )
  // 刚学会、还没播过首次展示动效的动作；老数据迁移时已对齐，不会一打开就重播。
  const freshUnlocks = useMemo(
    () => unlockedActions.filter((id) => !state.meta.celebratedUnlocks.includes(id)),
    [unlockedActions, state.meta.celebratedUnlocks],
  )

  useEffect(() => {
    if (freshUnlocks.length === 0) return
    const timer = setTimeout(() => {
      const current = stateRef.current
      const celebrated = Array.from(
        new Set([...current.meta.celebratedUnlocks, ...freshUnlocks]),
      )
      if (celebrated.length === current.meta.celebratedUnlocks.length) return
      const nextMeta: SoulpetMeta = {
        ...current.meta,
        schemaVersion: STORAGE_SCHEMA_VERSION,
        celebratedUnlocks: celebrated,
        updatedAt: new Date().toISOString(),
      }
      try {
        saveMeta(nextMeta)
      } catch {
        // 元信息写不进去时，本次会话内也不重播；下次打开再试。
      }
      commit({ ...current, meta: nextMeta })
    }, 3400)
    return () => clearTimeout(timer)
  }, [freshUnlocks, commit])

  // 等级提升时弹出一次成长动画；老数据迁移时 lastSeenLevel 已对齐当前等级，不会误触发。
  useEffect(() => {
    const current = stateRef.current
    if (current.levelUp) return
    if (
      current.meta.schemaVersion >= STORAGE_SCHEMA_VERSION &&
      current.meta.lastSeenLevel >= 1 &&
      growth.level > current.meta.lastSeenLevel
    ) {
      commit({ ...current, levelUp: { from: current.meta.lastSeenLevel, to: growth.level } })
    }
  }, [growth.level, state.meta.schemaVersion, state.meta.lastSeenLevel, state.levelUp, commit])

  const selectMood = useCallback(
    (mood: MoodId): ActionResult => {
      if (!isMoodId(mood)) {
        return { ok: false, message: '这个心情选项似乎不太对，请换一个试试。' }
      }

      const key = todayKey()
      const current = stateRef.current
      const nextSaved = { ...current.savedMoods, [key]: mood }

      try {
        saveMoodHistory(nextSaved)
        commit({
          ...current,
          savedMoods: nextSaved,
          moodHistory: { ...current.moodHistory, [key]: mood },
        })
        return { ok: true }
      } catch (error) {
        return {
          ok: false,
          message: messageFromError(error, '这次心情没有存进本地，请稍后再试。'),
        }
      }
    },
    [commit],
  )

  const saveDiary = useCallback(
    (rawContent: string): SaveDiaryResult => {
      const content = rawContent.trim()

      if (!content) {
        return { ok: false, message: '先写下一点今天的心情，再把它收好。' }
      }

      if (content.length > MAX_DIARY_CHARS) {
        return {
          ok: false,
          message: `这封信有点长，请控制在 ${MAX_DIARY_CHARS} 字以内。`,
        }
      }

      const current = stateRef.current
      if (!current.diariesReadable) {
        return {
          ok: false,
          message:
            current.diaryError ??
            '本机里的旧日记暂时无法读取。为了保护原来的内容，这次没有写入。',
        }
      }

      const entry: DiaryEntry = {
        id: createEntryId(),
        content,
        mood: current.moodHistory[todayKey()] ?? null,
        date: new Date().toISOString(),
      }

      try {
        const nextEntries = appendDiaryEntry(entry)
        commit({ ...current, entries: nextEntries })
        return { ok: true, entry }
      } catch (error) {
        return {
          ok: false,
          message: messageFromError(error, '这次没有保存成功，草稿还留着，请再试一次。'),
        }
      }
    },
    [commit],
  )

  const recordEcho = useCallback(
    (entryId: string, echo: CompanionEcho): ActionResult => {
      const current = stateRef.current
      commit({ ...current, echoes: { ...current.echoes, [entryId]: echo } })

      try {
        saveEcho(entryId, echo)
        return { ok: true }
      } catch (error) {
        return {
          ok: false,
          message: messageFromError(error, '回信已经显示，但没能写入本地存储。'),
        }
      }
    },
    [commit],
  )

  /** 保存情绪解读，并联动更新棉花糖的行为状态（动作 / 情绪光 / 低语）。 */
  const saveAnalysis = useCallback(
    (entryId: string, record: EmotionAnalysisRecord): ActionResult => {
      const current = stateRef.current
      try {
        saveAnalysisRecord(entryId, record)
      } catch (error) {
        return {
          ok: false,
          message: messageFromError(error, '情绪解读已经出来，但没能写入本地存储。'),
        }
      }

      const nextPet = derivePetBehavior(record, entryId)
      try {
        savePetBehavior(nextPet)
      } catch {
        // 宠物状态写入失败不阻止解读展示；页面仍会显示这次的行为。
      }

      commit({
        ...current,
        analyses: { ...current.analyses, [entryId]: record },
        pet: nextPet,
      })
      return { ok: true }
    },
    [commit],
  )

  const updateMemoryExtraction = useCallback(
    (entryId: string, memoryExtraction: MemoryExtractionState): ActionResult => {
      const current = stateRef.current
      const record = current.analyses[entryId]
      if (!record) return { ok: false, message: '还没有这封信的情绪解读。' }

      const nextRecord: EmotionAnalysisRecord = { ...record, memoryExtraction }
      try {
        saveAnalysisRecord(entryId, nextRecord)
      } catch (error) {
        return {
          ok: false,
          message: messageFromError(error, '记忆状态没能写入本地存储。'),
        }
      }

      commit({ ...current, analyses: { ...current.analyses, [entryId]: nextRecord } })
      return { ok: true }
    },
    [commit],
  )

  /** 把一次提取的候选记忆合并进漂流瓶，并记录这次提取的结果。 */
  const applyMemoryExtraction = useCallback(
    (
      entryId: string,
      candidates: readonly MemoryCandidate[],
      extractedAt: string,
    ): MemoryExtractionResult => {
      const current = stateRef.current
      const record = current.analyses[entryId]
      if (!record) return { ok: false, message: '还没有这封信的情绪解读。' }

      const now = new Date()
      const merged = mergeMemoryCandidates(current.memories, entryId, candidates, now)
      const nextRecord: EmotionAnalysisRecord = {
        ...record,
        memoryExtraction: {
          status: 'done',
          extractedAt,
          count: merged.added + merged.merged,
        },
      }

      try {
        saveMemories(merged.memories)
      } catch (error) {
        return { ok: false, message: messageFromError(error, '记忆没能写入本地存储。') }
      }

      try {
        saveAnalysisRecord(entryId, nextRecord)
      } catch (error) {
        // 回滚刚写入的记忆列表，避免“记忆在、状态却显示未完成”的错位。
        try {
          saveMemories(current.memories)
        } catch {
          // 回滚失败时保留现状，至少记忆数据没有丢失。
        }
        return { ok: false, message: messageFromError(error, '记忆状态没能写入本地存储。') }
      }

      commit({
        ...current,
        memories: merged.memories,
        analyses: { ...current.analyses, [entryId]: nextRecord },
      })
      return { ok: true, added: merged.added, merged: merged.merged }
    },
    [commit],
  )

  const deleteMemory = useCallback(
    (memoryId: string): ActionResult => {
      const current = stateRef.current
      try {
        const nextMemories = deleteMemoryById(memoryId)
        commit({ ...current, memories: nextMemories })
        return { ok: true }
      } catch (error) {
        return { ok: false, message: messageFromError(error, '这条记忆暂时没能删除，请再试一次。') }
      }
    },
    [commit],
  )

  const clearMemories = useCallback((): ActionResult => {
    const current = stateRef.current
    try {
      clearMemoryStorage()
      commit({ ...current, memories: [] })
      return { ok: true }
    } catch (error) {
      return { ok: false, message: messageFromError(error, '记忆暂时没能清空，请再试一次。') }
    }
  }, [commit])

  /** 删除一篇日记，同时清理它的回信、情绪解读、来源记忆以及由它触发的宠物状态。 */
  const deleteEntry = useCallback(
    (entryId: string): ActionResult => {
      const current = stateRef.current
      try {
        const result = purgeEntry(entryId)
        commit({
          ...current,
          entries: result.entries,
          echoes: result.echoes,
          analyses: result.analyses,
          memories: result.memories,
          pet: result.pet,
          levelUp: null,
        })
        return { ok: true }
      } catch (error) {
        return { ok: false, message: messageFromError(error, '这封信暂时没能删除，请再试一次。') }
      }
    },
    [commit],
  )

  const clearAllData = useCallback((): ActionResult => {
    try {
      clearAllLocalData()
      const meta = createDefaultMeta()
      try {
        saveMeta(meta)
      } catch {
        // 清空后写入新的元信息失败也不影响清空结果。
      }
      commit({
        entries: [],
        savedMoods: {},
        moodHistory: {},
        echoes: {},
        analyses: {},
        memories: [],
        pet: null,
        meta,
        diariesReadable: true,
        diaryError: null,
        warning: null,
        levelUp: null,
      })
      return { ok: true }
    } catch (error) {
      return { ok: false, message: messageFromError(error, '本地数据暂时没能清空，请再试一次。') }
    }
  }, [commit])

  const dismissLevelUp = useCallback(() => {
    const current = stateRef.current
    const currentGrowth = buildGrowthSummary(current.entries, current.moodHistory)
    const nextMeta: SoulpetMeta = {
      ...current.meta,
      schemaVersion: STORAGE_SCHEMA_VERSION,
      lastSeenLevel: Math.max(current.meta.lastSeenLevel, currentGrowth.level),
      updatedAt: new Date().toISOString(),
    }
    try {
      saveMeta(nextMeta)
    } catch {
      // 即使没能记住已读等级，也先关闭弹层。
    }
    commit({ ...current, meta: nextMeta, levelUp: null })
  }, [commit])

  const dismissWarning = useCallback(() => {
    const current = stateRef.current
    commit({ ...current, warning: null })
  }, [commit])

  return {
    entries: state.entries,
    moodHistory: state.moodHistory,
    todayMood,
    echoes: state.echoes,
    analyses: state.analyses,
    memories: state.memories,
    pet: state.pet,
    meta: state.meta,
    growth,
    interactions,
    unlocks,
    unlockedActions,
    freshUnlocks,
    warning: state.warning,
    diariesReadable: state.diariesReadable,
    diaryError: state.diaryError,
    levelUp: state.levelUp,
    selectMood,
    saveDiary,
    recordEcho,
    saveAnalysis,
    updateMemoryExtraction,
    applyMemoryExtraction,
    deleteMemory,
    clearMemories,
    deleteEntry,
    clearAllData,
    dismissLevelUp,
    dismissWarning,
  }
}

export type SoulpetVaultValue = ReturnType<typeof useSoulpetVault>
